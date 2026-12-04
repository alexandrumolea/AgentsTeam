import AppKit
import SwiftUI

/// Rulare fără ecran, pentru teste și pentru agenți:
/// - `Destinatie --exporta` scrie exportul „Cum mă organizez” și închide aplicația;
/// - `Destinatie --captura <fisier.png>` desenează ecranul Destinație (1440 × 860, @2x) și închide aplicația.
///   Merge și când ecranul Mac-ului e blocat sau captura de ecran nu e permisă.
enum FaraFereastra {
    static var args: [String] { ProcessInfo.processInfo.arguments }
    static var captura: String? { args.firstIndex(of: "--captura").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } }
    static var ceruta: Bool { args.contains("--exporta") || captura != nil }

    @MainActor
    static func dacaECeruta(store: Store, nav: Nav) async {
        guard ceruta else { return }
        if let cale = captura {
            let v = ZStack { Fundal(); DestinatieView() }
                .environment(store).environment(nav)
                .frame(width: 1440, height: 860)
                .environment(\.colorScheme, .light)
            let r = ImageRenderer(content: v)
            r.scale = 2
            if let img = r.cgImage, let png = NSBitmapImageRep(cgImage: img).representation(using: .png, properties: [:]) {
                try? png.write(to: URL(fileURLWithPath: cale))
            }
        } else {
            Export.ruleaza(store)
        }
        NSApp.terminate(nil)
    }
}
