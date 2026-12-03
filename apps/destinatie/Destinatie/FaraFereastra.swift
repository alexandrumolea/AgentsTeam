import AppKit

/// Rulare fără ecran: `Destinatie --exporta` scrie exportul „Cum mă organizez” și închide aplicația.
/// Util pentru teste și pentru un agent care vrea snapshot-ul fără să deschidă fereastra.
enum FaraFereastra {
    static var ceruta: Bool { ProcessInfo.processInfo.arguments.contains("--exporta") }

    @MainActor
    static func dacaECeruta(store: Store, nav: Nav) async {
        guard ceruta else { return }
        Export.ruleaza(store)
        NSApp.terminate(nil)
    }
}
