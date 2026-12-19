import SwiftUI

/// Ecranul 2: 13 luni, câte un rezultat pe fiecare fir, iar fiecare lună e un vas care se umple.
/// Clic pe luna curentă duce în ACUM, la pașii lunii (ecranul separat al lunii a fost scos pe 2026-12-19); celelalte luni nu se apasă.
struct AnulView: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var f: Double = 0

    private let wLuna: CGFloat = 140, wNod: CGFloat = 46, wVas: CGFloat = 300

    var body: some View {
        let luni = store.an?.luni ?? []
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                HStack(alignment: .bottom) {
                    VStack(alignment: .leading, spacing: 8) {
                        if let p = luni.first, let u = luni.last {
                            Lab(text: "\(Zile.luna(p.luna, an: true)) → \(Zile.luna(u.luna, an: true))")
                        }
                        Text("Un an. Fiecare lună se umple.").font(F.sora(50, 300)).foregroundStyle(C.text)
                    }
                    Spacer()
                    HStack(alignment: .bottom, spacing: 44) {
                        stat(Numar(value: Double(store.pasiFacuti) * f, font: F.sora(54, 250)), "pași făcuți")
                        stat(Text("\(luni.filter { store.lunaIncheiata($0.luna) }.count)").font(F.sora(54, 250)), "luni încheiate din \(luni.count)")
                    }
                }
                .padding(.horizontal, 14)

                HStack(spacing: 0) {
                    Color.clear.frame(width: wLuna + wNod)
                    Lab(text: "Profesional").frame(maxWidth: .infinity, alignment: .leading)
                    Lab(text: "Personal").frame(maxWidth: .infinity, alignment: .leading)
                    Lab(text: "Luna se umple").frame(width: wVas, alignment: .leading)
                }
                .padding(.horizontal, 20).padding(.top, 26).padding(.bottom, 10)

                ZStack(alignment: .topLeading) {
                    // firul timpului
                    Rectangle().fill(C.text.opacity(0.15)).frame(width: 1.5)
                        .padding(.leading, 20 + wLuna + wNod / 2 - 0.75).padding(.vertical, 24)
                    VStack(spacing: 4) {
                        ForEach(luni) { m in rand(m, primul: m.id == luni.first?.id) }
                    }
                }
            }
            .padding(.horizontal, 40).padding(.top, 26).padding(.bottom, 40)
        }
        .scrollContentBackground(.hidden)
        .onAppear {
            if reduceMotion { f = 1 } else { withAnimation(.easeOut(duration: 1.6)) { f = 1 } }
        }
    }

    private func stat<V: View>(_ v: V, _ eticheta: String) -> some View {
        VStack(spacing: 0) {
            v.foregroundStyle(C.text)
            Text(eticheta).font(F.inter(16)).foregroundStyle(C.muted)
        }
    }

    @ViewBuilder
    private func rand(_ m: LunaAn, primul: Bool) -> some View {
        let acum = m.luna == store.lunaCurenta
        let (nume, an) = Zile.lunaScurta(m.luna)
        let aratAn = primul || nume == "Ian" || m.id == store.an?.luni.last?.id
        let termen = (m.profesional?.termen ?? false) || (m.personal?.termen ?? false)
        let pasi = store.luni[m.luna]?.pasi ?? []
        let castiguri = store.castiguri.filter { $0.data.hasPrefix(m.luna) }.count

        Button { if acum { nav.ecran = .acum; nav.fataAcum = .lista } } label: {
            HStack(spacing: 0) {
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text(nume).font(F.sora(26, 300))
                    if aratAn { Text(an).font(F.sora(16, 300)).foregroundStyle(C.muted) }
                }
                .foregroundStyle(C.text)
                .frame(width: wLuna, alignment: .leading)

                Group {
                    if termen {
                        Rectangle().fill(C.text).frame(width: 15, height: 15).rotationEffect(.degrees(45))
                            .overlay(Rectangle().stroke(.white, lineWidth: 2).frame(width: 11, height: 11).rotationEffect(.degrees(45)))
                    } else {
                        Circle().strokeBorder(C.text.opacity(0.45), lineWidth: 2).frame(width: 14, height: 14)
                            .background(Circle().fill(C.bg))
                    }
                }
                .frame(width: wNod)

                celula(m.profesional, personal: false, termen: m.profesional?.termen ?? false, castiguri: castiguri)
                    .frame(maxWidth: .infinity, alignment: .leading)
                celula(m.personal, personal: true, termen: m.personal?.termen ?? false, castiguri: 0)
                    .frame(maxWidth: .infinity, alignment: .leading)

                HStack(spacing: 14) {
                    if pasi.isEmpty {
                        Capsule().strokeBorder(C.text.opacity(0.12), lineWidth: 1.5).frame(width: 196, height: 20)
                        Text("–").font(F.inter(17)).foregroundStyle(C.muted).frame(width: 60, alignment: .trailing)
                    } else {
                        BaraStari(stari: pasi.map(store.stare), umplere: f, inaltime: 20).frame(width: 196)
                        HStack(spacing: 0) {
                            Text("\(pasi.filter { store.stare($0) == .gata }.count)").font(F.inter(18, 700))
                            Text("/\(pasi.count)").font(F.inter(18))
                        }
                        .foregroundStyle(C.text).frame(width: 60, alignment: .trailing)
                    }
                }
                .frame(width: wVas, alignment: .leading)
            }
            .padding(.horizontal, 20).frame(height: 62)
            .background {
                if acum {
                    RoundedRectangle(cornerRadius: 14).fill(.white).shadow(color: .black.opacity(0.07), radius: 10, y: 2)
                }
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .allowsHitTesting(acum)
        .help(acum ? "Pașii lunii, în Acum (⌘1)" : "")
    }

    @ViewBuilder
    private func celula(_ r: Rezultat?, personal: Bool, termen: Bool, castiguri: Int) -> some View {
        let arie = r?.arie
        let text = r?.rezultat
        HStack(spacing: 12) {
            if r == nil || (personal && (arie == nil || text == nil)) {
                Chip(id: personal ? "P" : "R", punctat: true)
                Text("de definit").font(F.inter(18)).foregroundStyle(C.muted)
            } else if arie == nil || arie == "–" || text == nil {
                Chip(id: "–")
                Text("Niciun rezultat planificat").font(F.inter(18)).foregroundStyle(C.atentie)
            } else {
                Chip(id: arie!)
                Text(text!).font(F.inter(18)).foregroundStyle(C.text).lineLimit(1)
                if termen { Text("TERMEN").font(F.inter(14, 700)).tracking(1.2).foregroundStyle(C.text) }
                if castiguri > 0 { Text("✓ \(castiguri)").font(F.inter(17, 650)).foregroundStyle(C.pro) }
            }
        }
        .padding(.trailing, 16)
    }
}
