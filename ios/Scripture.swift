import SwiftUI
import WebKit
import UIKit

@main
struct ScriptureApp: App {
    var body: some Scene {
        WindowGroup { Reader() }
    }
}

struct Reader: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.userContentController.addScriptMessageHandler(
            context.coordinator, contentWorld: .page, name: "copyVerse")
        let view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = context.coordinator
        view.allowsLinkPreview = false
        view.scrollView.contentInsetAdjustmentBehavior = .never
        context.coordinator.load(view)
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKScriptMessageHandlerWithReply {
        private let entry = Bundle.main.url(forResource: "index", withExtension: "html",
                                            subdirectory: "shared")

        func load(_ view: WKWebView) {
            guard let file = entry else {
                view.loadHTMLString("<h1>Missing reader files</h1>", baseURL: nil)
                return
            }
            view.loadFileURL(file, allowingReadAccessTo: file.deletingLastPathComponent())
        }

        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            load(webView)
        }

        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard action.targetFrame?.isMainFrame == true,
                  let url = action.request.url, url.isFileURL,
                  url.standardizedFileURL == entry?.standardizedFileURL else {
                decisionHandler(.cancel)
                return
            }
            decisionHandler(.allow)
        }

        func userContentController(_ userContentController: WKUserContentController,
                                   didReceive message: WKScriptMessage,
                                   replyHandler: @escaping (Any?, String?) -> Void) {
            guard message.name == "copyVerse", message.frameInfo.isMainFrame,
                  let url = message.frameInfo.request.url, url.isFileURL,
                  url.standardizedFileURL == entry?.standardizedFileURL,
                  let text = message.body as? String, !text.isEmpty,
                  text.utf16.count <= 100000 else {
                replyHandler(nil, "Invalid copy request")
                return
            }
            UIPasteboard.general.setItems([["public.utf8-plain-text": text]],
                                          options: [.localOnly: true])
            replyHandler(true, nil)
        }
    }
}
