// swift-tools-version: 5.8
import PackageDescription
import AppleProductTypes

let package = Package(
    name: "Scripture",
    platforms: [.iOS("16.0")],
    products: [
        .iOSApplication(
            name: "Scripture",
            targets: ["AppModule"],
            bundleIdentifier: "org.scripture.kjvreader.playground",
            displayVersion: "1.3",
            bundleVersion: "5",
            appIcon: .asset("AppIcon"),
            accentColor: .presetColor(.green),
            supportedDeviceFamilies: [.pad, .phone],
            supportedInterfaceOrientations: [
                .portrait, .landscapeRight, .landscapeLeft,
                .portraitUpsideDown(.when(deviceFamilies: [.pad]))
            ]
        )
    ],
    targets: [
        .executableTarget(
            name: "AppModule",
            path: ".",
            resources: [.copy("shared"), .process("Assets.xcassets")]
        )
    ]
)
