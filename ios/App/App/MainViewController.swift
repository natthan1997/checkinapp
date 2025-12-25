import UIKit
import Capacitor
import WebKit

final class MainViewController: CAPBridgeViewController, UIScrollViewDelegate, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandler {
    private var refreshControl: UIRefreshControl?
    private var globeView: UIImageView?

    private var reloadIndicator: UIView?
    private var reloadIndicatorGlobe: UIImageView?
    private var reloadIndicatorLabel: UILabel?
    private var hideIndicatorWorkItem: DispatchWorkItem?

    private var isRefreshing = false

    // Observe pull distance to keep fixed web UI (bottom bar) visually anchored.
    private var contentOffsetObservation: NSKeyValueObservation?
    private var lastFixedOffsetSent: CGFloat = .greatestFiniteMagnitude

    private var webViewConfigured = false
    private var didShowDebugBootIndicator = false

    private weak var forwardedNavigationDelegate: WKNavigationDelegate?
    private var didAttachWebViewDebugHooks = false
    private var didKickInitialLoad = false

    private var didAttachRefreshDoneHandler = false
    private var didAttachPlatformInfoScript = false

    private var debugOverlay: UIView?
    private var debugLabel: UILabel?
    private var lastDebugLine: String = ""

    private var isWebDebugEnabled: Bool {
        // Driven by ios/debug.xcconfig -> CAPACITOR_DEBUG build setting -> Info.plist.
        let v = Bundle.main.object(forInfoDictionaryKey: "CAPACITOR_DEBUG")
        if let b = v as? Bool { return b }
        if let s = v as? String {
            return s == "1" || s.lowercased() == "true" || s.lowercased() == "yes"
        }
        return false
    }

    // Pull-to-refresh style feedback (visible while dragging).
    private var pullStartedAtTop = false
    private var pullReachedThreshold = false

    override func viewDidLoad() {
        super.viewDidLoad()

        // Keep the background white during overscroll/pull.
        view.backgroundColor = .white

        // Native reload indicator (reliable even when UIRefreshControl isn't revealed).
        setupReloadIndicator()

        if isWebDebugEnabled {
            setupDebugOverlay()
        }
    }

    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        // This is called after the WKWebView has been created.
        configureWebViewIfNeeded()

        // Failsafe: if the initial navigation doesn't happen (black screen), force-load the local server root.
        scheduleInitialLoadKickIfNeeded()

#if DEBUG
        // Device-debug proof: show a brief native indicator + haptic once at boot.
        // If you don't see this, the custom VC isn't running / build wasn't updated.
        if didShowDebugBootIndicator == false {
            didShowDebugBootIndicator = true
            DispatchQueue.main.async { [weak self] in
                self?.showReloadIndicator()
                UIImpactFeedbackGenerator(style: .light).impactOccurred()
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) {
                    self?.hideReloadIndicator()
                }
            }
        }
#endif
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        // Fallback: some Capacitor lifecycle edge-cases can delay webView availability.
        configureWebViewIfNeeded()
        // Ensure the indicator stays above the web content.
        if let indicator = reloadIndicator {
            view.bringSubviewToFront(indicator)
        }

        if let overlay = debugOverlay {
            view.bringSubviewToFront(overlay)
        }

        scheduleInitialLoadKickIfNeeded()
    }

    private func scheduleInitialLoadKickIfNeeded() {
        guard didKickInitialLoad == false else { return }
        didKickInitialLoad = true

        DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { [weak self] in
            self?.kickInitialLoadIfBlank()
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.25) { [weak self] in
            self?.kickInitialLoadIfBlank()
        }
    }

    private func kickInitialLoadIfBlank() {
        guard let webView = self.webView else {
            if isWebDebugEnabled { updateDebug("WebView: not created yet") }
            return
        }

        let urlString = webView.url?.absoluteString ?? ""
        let isBlank = urlString.isEmpty || urlString == "about:blank"

        if isWebDebugEnabled {
            let current = urlString.isEmpty ? "(empty)" : urlString
            updateDebug("WebView: check blank=\(isBlank)\n\(current)")
        }

        guard isBlank else { return }

        // Capacitor's local server should be available at capacitor://localhost/
        if let url = URL(string: "capacitor://localhost/") {
            if isWebDebugEnabled { updateDebug("WebView: force load\n\(url.absoluteString)") }
            webView.load(URLRequest(url: url))
        }
    }

    private func configureWebViewIfNeeded() {
        guard webViewConfigured == false else { return }
        guard let webView = self.webView else { return }
        webViewConfigured = true

        // Prevent black “rubber-band” background while pulling.
        webView.isOpaque = false
        webView.backgroundColor = .white

        let uc = webView.configuration.userContentController

        // Always-on refresh completion hook (web -> native).
        if didAttachRefreshDoneHandler == false {
            didAttachRefreshDoneHandler = true
            uc.removeScriptMessageHandler(forName: "nativeRefreshDone")
            uc.add(self, name: "nativeRefreshDone")
        }

        // Platform + device-idiom flags for the web layer.
        // This lets the React shell render iPhone vs iPad UI without guessing by width.
        if didAttachPlatformInfoScript == false {
            didAttachPlatformInfoScript = true
            let idiom = (UIDevice.current.userInterfaceIdiom == .pad) ? "pad" : "phone"
            let js = "(function(){try{document.documentElement.dataset.platform='native-ios';document.documentElement.dataset.idiom='\(idiom)';}catch(e){}})();"
            let script = WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: false)
            uc.addUserScript(script)
        }

        // Enables the native edge-swipe back/forward gesture (like Safari), which makes navigation
        // feel much closer to a real iOS app.
        webView.allowsBackForwardNavigationGestures = true

        // Prevent long-press previews / context actions that can offer "Open in Browser".
        webView.allowsLinkPreview = false
        webView.uiDelegate = self

        // Keep Capacitor's navigation delegate behavior but also capture load failures.
        forwardedNavigationDelegate = webView.navigationDelegate
        webView.navigationDelegate = self

        if isWebDebugEnabled {
            attachWebViewDebugHooksIfNeeded(webView)
        }

        let scrollView = webView.scrollView

        // Scroll tuning:
        // - Prevent accidental horizontal "wiggle" (page feels wider than screen)
        // - Keep the vertical rubber-band bounce for a smooth, native feel
        scrollView.alwaysBounceVertical = true
        scrollView.bounces = true
        scrollView.alwaysBounceHorizontal = false
        scrollView.isDirectionalLockEnabled = true
        scrollView.showsHorizontalScrollIndicator = false
        scrollView.scrollsToTop = true

        // Keep scrollView background consistent while overscrolling.
        scrollView.backgroundColor = .white

        // Native pull-to-refresh (single source of truth).
        // This provides the standard iOS “held” pull space while refreshing.
        if refreshControl == nil {
            let rc = UIRefreshControl()
            // Hide the default spinner; we show our own arrow indicator.
            rc.tintColor = .clear
            rc.addTarget(self, action: #selector(handleNativeRefreshControl(_:)), for: .valueChanged)
            scrollView.refreshControl = rc
            refreshControl = rc
        }

        // Keep fixed-position web UI from shifting when iOS adjusts insets during pull-to-refresh.
        // This does NOT trigger reloads; it only syncs a CSS variable.
        contentOffsetObservation = scrollView.observe(\.contentOffset, options: [.new]) { [weak self] sv, _ in
            self?.syncFixedUiOffset(scrollView: sv)
        }

        // Visual pull-to-refresh feedback (arrow rotation while dragging).
        // The actual refresh trigger is UIRefreshControl.
        scrollView.panGestureRecognizer.addTarget(self, action: #selector(handleScrollPan(_:)))
    }

    @objc private func handleNativeRefreshControl(_ sender: UIRefreshControl) {
        // UIRefreshControl already adjusted the insets and is holding the space.
        triggerReload(withIndicator: true)
    }

    private func syncFixedUiOffset(scrollView: UIScrollView) {
        guard let webView = self.webView else { return }

        // Only counter-shift fixed UI while the refresh is actively holding space.
        // During normal dragging, we keep the var at 0 to avoid visible jitter.
        guard refreshControl?.isRefreshing == true else {
            if lastFixedOffsetSent != 0 {
                lastFixedOffsetSent = 0
                webView.evaluateJavaScript(
                    "document.documentElement.style.setProperty('--native-fixed-offset','0px')",
                    completionHandler: nil
                )
            }
            return
        }

        // At rest, contentOffset.y == -adjustedContentInset.top
        let topY = -scrollView.adjustedContentInset.top
        let pullDistance = max(0, topY - scrollView.contentOffset.y)
        let offset = -pullDistance

        // Avoid spamming JS; only update when it meaningfully changes.
        if abs(offset - lastFixedOffsetSent) < 1 { return }
        lastFixedOffsetSent = offset

        let px = Int(offset.rounded())
        webView.evaluateJavaScript(
            "document.documentElement.style.setProperty('--native-fixed-offset','\(px)px')",
            completionHandler: nil
        )
    }

    private func setupDebugOverlay() {
        let container = UIView()
        container.translatesAutoresizingMaskIntoConstraints = false
        container.backgroundColor = UIColor.black.withAlphaComponent(0.72)
        container.layer.cornerRadius = 12
        container.isHidden = false
        container.alpha = 1
        container.layer.zPosition = 10000

        let label = UILabel()
        label.translatesAutoresizingMaskIntoConstraints = false
        label.textColor = .white
        label.numberOfLines = 3
        label.font = .monospacedSystemFont(ofSize: 11, weight: .semibold)
        label.text = "WebView: booting…"

        container.addSubview(label)
        NSLayoutConstraint.activate([
            label.leadingAnchor.constraint(equalTo: container.leadingAnchor, constant: 10),
            label.trailingAnchor.constraint(equalTo: container.trailingAnchor, constant: -10),
            label.topAnchor.constraint(equalTo: container.topAnchor, constant: 8),
            label.bottomAnchor.constraint(equalTo: container.bottomAnchor, constant: -8)
        ])

        view.addSubview(container)
        NSLayoutConstraint.activate([
            container.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 10),
            container.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -10),
            container.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -10)
        ])

        self.debugOverlay = container
        self.debugLabel = label
    }

    private func updateDebug(_ text: String) {
        guard text != lastDebugLine else { return }
        lastDebugLine = text
        DispatchQueue.main.async { [weak self] in
            self?.debugLabel?.text = text
        }
        NSLog("[checkin][web] %@", text)
    }

    private func attachWebViewDebugHooksIfNeeded(_ webView: WKWebView) {
        guard didAttachWebViewDebugHooks == false else { return }
        didAttachWebViewDebugHooks = true

        updateDebug("WebView: attaching debug hooks…")

        let uc = webView.configuration.userContentController
        // Avoid duplicate handler registration.
        uc.removeScriptMessageHandler(forName: "nativeLog")
        uc.add(self, name: "nativeLog")

        let js = """
        (function(){
          function safeSend(level, args){
            try {
              var msg = Array.prototype.slice.call(args).map(function(x){
                try { return typeof x === 'string' ? x : JSON.stringify(x); } catch(e) { return String(x); }
              }).join(' ');
              window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.nativeLog &&
                window.webkit.messageHandlers.nativeLog.postMessage({ level: level, message: msg });
            } catch (e) {}
          }

          var orig = {
            log: console.log,
            warn: console.warn,
            error: console.error
          };
          console.log = function(){ safeSend('log', arguments); orig.log && orig.log.apply(console, arguments); };
          console.warn = function(){ safeSend('warn', arguments); orig.warn && orig.warn.apply(console, arguments); };
          console.error = function(){ safeSend('error', arguments); orig.error && orig.error.apply(console, arguments); };

          window.addEventListener('error', function(e){
            safeSend('window.error', [e.message || 'error', (e.filename||''), (e.lineno||0)+':'+(e.colno||0)]);
          });
          window.addEventListener('unhandledrejection', function(e){
            safeSend('unhandledrejection', [String(e.reason || 'unknown')]);
          });
        })();
        """
        let script = WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: false)
        uc.addUserScript(script)
    }

    // MARK: - WKScriptMessageHandler
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "nativeRefreshDone" {
            DispatchQueue.main.async { [weak self] in
                self?.endRefreshUI()
            }
            return
        }

        guard isWebDebugEnabled else { return }
        guard message.name == "nativeLog" else { return }
        if let dict = message.body as? [String: Any] {
            let level = (dict["level"] as? String) ?? "log"
            let msg = (dict["message"] as? String) ?? "(no message)"
            let url = self.webView?.url?.absoluteString ?? "(no url)"
            updateDebug("JS[\(level)]: \(msg)\n\(url)")
        } else {
            let url = self.webView?.url?.absoluteString ?? "(no url)"
            updateDebug("JS: \(String(describing: message.body))\n\(url)")
        }
    }

    // MARK: - WKNavigationDelegate
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let forwarded = forwardedNavigationDelegate, forwarded !== self {
            forwarded.webView?(webView, decidePolicyFor: navigationAction, decisionHandler: decisionHandler)
            return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
        if isWebDebugEnabled {
            let url = webView.url?.absoluteString ?? "(no url)"
            updateDebug("WebView: loading…\n\(url)")
        }
        forwardedNavigationDelegate?.webView?(webView, didStartProvisionalNavigation: navigation)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if isWebDebugEnabled {
            let url = webView.url?.absoluteString ?? "(no url)"
            updateDebug("WebView: loaded\n\(url)")
        }
        forwardedNavigationDelegate?.webView?(webView, didFinish: navigation)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if isWebDebugEnabled {
            let url = webView.url?.absoluteString ?? "(no url)"
            updateDebug("WebView: fail provisional\n\(error.localizedDescription)\n\(url)")
        }
        forwardedNavigationDelegate?.webView?(webView, didFailProvisionalNavigation: navigation, withError: error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        if isWebDebugEnabled {
            let url = webView.url?.absoluteString ?? "(no url)"
            updateDebug("WebView: fail\n\(error.localizedDescription)\n\(url)")
        }
        forwardedNavigationDelegate?.webView?(webView, didFail: navigation, withError: error)
    }

    @available(iOS 13.0, *)
    func webView(
        _ webView: WKWebView,
        contextMenuConfigurationForElement elementInfo: WKContextMenuElementInfo,
        completionHandler: @escaping (UIContextMenuConfiguration?) -> Void
    ) {
        // Disable all context menus inside the webview.
        completionHandler(nil)
    }

    private func topOffsetY(for scrollView: UIScrollView) -> CGFloat {
        return -scrollView.adjustedContentInset.top
    }

    private func setupReloadIndicator() {
        let container = UIView()
        container.translatesAutoresizingMaskIntoConstraints = false
        container.backgroundColor = .white
        container.layer.cornerRadius = 20
        container.layer.borderWidth = 1
        container.layer.borderColor = UIColor.separator.cgColor
        container.layer.shadowColor = UIColor.black.cgColor
        container.layer.shadowOpacity = 0.08
        container.layer.shadowRadius = 10
        container.layer.shadowOffset = CGSize(width: 0, height: 6)
        container.alpha = 0
        container.isHidden = true
        container.layer.zPosition = 9999

        let globe = UIImageView(image: UIImage(systemName: "arrow.clockwise"))
        globe.tintColor = .label
        globe.translatesAutoresizingMaskIntoConstraints = false

        container.addSubview(globe)
        NSLayoutConstraint.activate([
            globe.centerXAnchor.constraint(equalTo: container.centerXAnchor),
            globe.centerYAnchor.constraint(equalTo: container.centerYAnchor),
            globe.heightAnchor.constraint(equalToConstant: 24),
            globe.widthAnchor.constraint(equalToConstant: 24),
            container.heightAnchor.constraint(equalToConstant: 40),
            container.widthAnchor.constraint(equalToConstant: 40)
        ])

        view.addSubview(container)
        NSLayoutConstraint.activate([
            container.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 12),
            container.centerXAnchor.constraint(equalTo: view.centerXAnchor)
        ])

        self.reloadIndicator = container
        self.reloadIndicatorGlobe = globe
        self.reloadIndicatorLabel = nil
    }

    private func startGlobeSpin(on imageView: UIImageView?) {
        guard let imageView else { return }
        if imageView.layer.animation(forKey: "globeSpin") != nil { return }

        let rotation = CABasicAnimation(keyPath: "transform.rotation.z")
        rotation.toValue = Double.pi * 2
        rotation.duration = 0.9
        rotation.isCumulative = true
        rotation.repeatCount = .infinity
        imageView.layer.add(rotation, forKey: "globeSpin")
    }

    private func setGlobeRotation(progress: CGFloat) {
        guard let globe = reloadIndicatorGlobe else { return }
        let clamped = max(0, min(progress, 1))
        let angle = CGFloat(Double.pi * 2) * clamped
        globe.layer.removeAnimation(forKey: "globeSpin")
        globe.transform = CGAffineTransform(rotationAngle: angle)
    }

    private func stopGlobeSpin(on imageView: UIImageView?) {
        imageView?.layer.removeAnimation(forKey: "globeSpin")
    }

    private func showReloadIndicator() {
        guard let indicator = reloadIndicator else { return }
        // Keep it on top of the web content.
        view.bringSubviewToFront(indicator)
        indicator.isHidden = false
        UIView.animate(withDuration: 0.15) { [weak indicator] in
            indicator?.alpha = 1
        }
        startGlobeSpin(on: reloadIndicatorGlobe)
    }

    private func showReloadIndicator(pullProgress: CGFloat, willTrigger: Bool) {
        guard let indicator = reloadIndicator else { return }
        view.bringSubviewToFront(indicator)
        indicator.isHidden = false

        let alpha = max(0.0, min(1.0, pullProgress))
        indicator.alpha = alpha

        setGlobeRotation(progress: pullProgress)
    }

    private func hideReloadIndicator() {
        guard let indicator = reloadIndicator else { return }
        UIView.animate(withDuration: 0.2, animations: {
            indicator.alpha = 0
        }, completion: { _ in
            indicator.isHidden = true
        })
        stopGlobeSpin(on: reloadIndicatorGlobe)
    }

    private func endRefreshUI() {
        hideIndicatorWorkItem?.cancel()
        hideIndicatorWorkItem = nil
        hideReloadIndicator()
        stopGlobeSpin(on: globeView)
        isRefreshing = false

        if refreshControl?.isRefreshing == true {
            refreshControl?.endRefreshing()
        }

        // Ensure web UI snaps back if we missed an update.
        lastFixedOffsetSent = .greatestFiniteMagnitude
        self.webView?.evaluateJavaScript(
            "document.documentElement.style.setProperty('--native-fixed-offset','0px')",
            completionHandler: nil
        )
    }

    private func triggerReload(withIndicator: Bool) {
        guard let webView = self.webView else { return }
        guard isRefreshing == false else { return }
        isRefreshing = true

        if withIndicator {
            // Show a native overlay so users always see a reload indicator.
            showReloadIndicator()
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
        }

        // IMPORTANT: In Next.js static export, hard reload often reboots at / (index.html).
        // So we do an in-app refresh via a single custom event handled by the React shell.
        let reloadScript = """
            (function() {
                window.dispatchEvent(new CustomEvent('native-refresh'));
            })();
        """
        
        webView.evaluateJavaScript(reloadScript, completionHandler: nil)

        // Fallback: end UI if web layer doesn't send nativeRefreshDone
        let work = DispatchWorkItem { [weak self] in
            self?.endRefreshUI()
        }
        hideIndicatorWorkItem?.cancel()
        hideIndicatorWorkItem = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.5, execute: work)
    }

    @objc private func handleScrollPan(_ recognizer: UIPanGestureRecognizer) {
        guard let scrollView = self.webView?.scrollView else { return }
        if isRefreshing || refreshControl?.isRefreshing == true { return }

        let topY = topOffsetY(for: scrollView)
        let currentOffset = scrollView.contentOffset.y
        let distanceFromTop = currentOffset - topY
        let translation = recognizer.translation(in: scrollView)
        let isPullingDown = translation.y > 0

        // Match native feel: this is only for indicator progress, not the trigger.
        let threshold: CGFloat = 120
        let progress = max(0, min(translation.y / threshold, 1))

        switch recognizer.state {
        case .began:
            // ตรวจสอบว่าอยู่ใกล้ด้านบนหรือไม่ (เพิ่ม tolerance ให้กว้างขึ้น)
            pullStartedAtTop = distanceFromTop <= 80
            pullReachedThreshold = false
        case .changed:
            guard pullStartedAtTop, isPullingDown else {
                // ถ้าไม่ได้ลากจากด้านบน ไม่แสดง indicator
                return
            }

            // If we're very close to the top but not exactly there, snap to top so UIRefreshControl can engage.
            if distanceFromTop > 0.5 {
                scrollView.setContentOffset(CGPoint(x: 0, y: topY), animated: false)
            }

            let willTrigger = translation.y >= threshold
            showReloadIndicator(pullProgress: progress, willTrigger: willTrigger)

            if willTrigger, pullReachedThreshold == false {
                pullReachedThreshold = true
                UIImpactFeedbackGenerator(style: .light).impactOccurred()
            }
            if !willTrigger {
                pullReachedThreshold = false
            }
        case .ended, .cancelled, .failed:
            pullStartedAtTop = false
            pullReachedThreshold = false
            // Do not trigger refresh here; UIRefreshControl is the only trigger.
            if refreshControl?.isRefreshing != true && isRefreshing == false {
                hideReloadIndicator()
            }
        default:
            break
        }
    }

}
