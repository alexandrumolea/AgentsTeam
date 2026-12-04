import AppKit
import SwiftUI

/// Rulare fără ecran, pentru teste și pentru agenți:
/// - `Destinatie --exporta` scrie exportul „Cum mă organizez” și închide aplicația;
/// - `Destinatie --captura <fisier.png>` desenează ecranul Destinație (1440 × 860, @2x) și închide aplicația.
///   Cu `--ecran echipa` desenează ecranul Echipa (lățime 1440, înălțimea cât conținutul, minim 860).
///   Merge și când ecranul Mac-ului e blocat sau captura de ecran nu e permisă.
enum FaraFereastra {
    static var args: [String] { ProcessInfo.processInfo.arguments }
    static var captura: String? { args.firstIndex(of: "--captura").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } }
    static var ecran: String { args.firstIndex(of: "--ecran").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } ?? "destinatie" }
    static var ceruta: Bool { args.contains("--exporta") || captura != nil }

    @MainActor
    static func dacaECeruta(store: Store, nav: Nav) async {
        guard ceruta else { return }
        if let cale = captura {
            let v = Group {
                if ecran == "echipa" {
                    EchipaContinut().frame(width: 1440).frame(minHeight: 860, alignment: .top)
                        .background(Fundal())
                } else {
                    ZStack { Fundal(); DestinatieView() }.frame(width: 1440, height: 860)
                }
            }
                .environment(store).environment(nav)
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
