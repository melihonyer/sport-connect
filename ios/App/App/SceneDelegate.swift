import UIKit
import Capacitor

/// iOS 27 SDK'sıyla derlenen uygulama UIScene yaşam döngüsü kullanmazsa iOS 27'de açılışta kapanıyor
/// (1.2.3, 10 Aralık 2026). Pencere Main.storyboard'dan kurulur (Info.plist UISceneStoryboardFile);
/// link ve Universal Link'ler Capacitor 8'in beklediği yere, ApplicationDelegateProxy'ye aktarılır
/// (App eklentisi appUrlOpen ve getLaunchUrl oradan okur).
class SceneDelegate: UIResponder, UIWindowSceneDelegate {

    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        // Soğuk açılışta gelen link: köprü henüz yokken lastURL'e yazılır, getLaunchUrl okur.
        for context in connectionOptions.urlContexts {
            forward(url: context.url, options: context.options)
        }
        for activity in connectionOptions.userActivities {
            forward(activity: activity)
        }
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        for context in URLContexts {
            forward(url: context.url, options: context.options)
        }
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        forward(activity: userActivity)
    }

    private func forward(url: URL, options sceneOptions: UIScene.OpenURLOptions) {
        var options: [UIApplication.OpenURLOptionsKey: Any] = [:]
        if let source = sceneOptions.sourceApplication {
            options[.sourceApplication] = source
        }
        if let annotation = sceneOptions.annotation {
            options[.annotation] = annotation
        }
        options[.openInPlace] = sceneOptions.openInPlace
        _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, open: url, options: options)
    }

    private func forward(activity: NSUserActivity) {
        _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, continue: activity, restorationHandler: { _ in })
    }
}
