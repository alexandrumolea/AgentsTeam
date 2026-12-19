import SwiftUI

/// Ecranul 1: fraza mare, cele 2 inele (media firelor), contorul de pași, cele 8 bare și semnalul lui Tudor.
/// Tot ecranul e desenat pe o planșă de 1440 × 860 și se scalează cu fereastra (s), ca să încapă fără scroll.
struct DestinatieView: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    private var directieVizibila: Bool { store.destinatie?.directie != nil }
    @State private var f: Double = FaraFereastra.captura == nil ? 0 : 1   // 0 = gol, 1 = cât e acum

    var body: some View {
        GeometryReader { g in
            let s = min(g.size.width / 1440, g.size.height / 860)
            if let d = store.destinatie {
                VStack(alignment: .leading, spacing: 0) {
                    HStack(spacing: 26 * s) {
                        Lab(text: "Destinația · \(Zile.lung(d.termen))")
                        Lab(text: "Mai sunt \(store.zileRamase) de zile", color: C.text)
                    }
                    .scaleEffect(max(s, 0.85), anchor: .leading)
                    Text(d.fraza)
                        .font(F.sora(64 * s, 300))
                        .foregroundStyle(C.text)
                        .lineSpacing(6 * s)
                        .minimumScaleFactor(0.6)
                        .lineLimit(4)
                        .frame(maxWidth: 1220 * s, alignment: .leading)
                        .padding(.top, 18 * s)
                        .accessibilityAddTraits(.isHeader)
                    if let st = d.directie?.strategie {
                        HStack(alignment: .firstTextBaseline, spacing: 14) {
                            Lab(text: "Strategia")
                            Text(st).font(F.inter(20, 500)).foregroundStyle(C.text)
                        }
                        .scaleEffect(max(s, 0.85), anchor: .leading)
                        .padding(.top, 12 * s)
                        .accessibilityElement(children: .combine)
                    }

                    HStack(alignment: .top, spacing: 44 * s) {
                        VStack(alignment: .leading, spacing: 0) {
                            HStack(alignment: .top, spacing: 30 * s) {
                                Inel(profesional: true, s: s, f: f)
                                Inel(profesional: false, s: s, f: f)
                            }
                            HStack(alignment: .firstTextBaseline, spacing: 6 * s) {
                                Numar(value: Double(store.pasiFacuti) * f, font: F.sora(30 * s, 300))
                                Text("pași făcuți până acum").font(F.inter(17 * s)).foregroundStyle(C.muted)
                            }
                            .frame(width: 400 * s)
                            .padding(.top, directieVizibila ? 10 * s : 30 * s)
                            Spacer(minLength: (directieVizibila ? 10 : 16) * s)
                            if let sem = store.semnalDeschis {
                                SemnalCard(semnal: sem, s: s)
                            }
                        }
                        .frame(width: 420 * s)

                        HStack(alignment: .top, spacing: 18 * s) {
                            CardFir(profesional: true, s: s, f: f)
                            CardFir(profesional: false, s: s, f: f)
                        }
                    }
                    .padding(.top, directieVizibila ? 20 * s : 40 * s)
                    .frame(maxHeight: .infinity, alignment: .top)
                }
                .padding(.leading, 100 * s).padding(.trailing, 90 * s)
                .padding(.top, 30 * s).padding(.bottom, 34 * s)
                .frame(width: g.size.width, height: g.size.height, alignment: .topLeading)
            }
        }
        .onAppear(perform: porneste)
    }

    /// La deschidere totul se umple de la 0 (1,6 s). Cu „Reduce motion”, starea finală apare direct.
    private func porneste() {
        if FaraFereastra.captura != nil { return }
        if let c = ProcessInfo.processInfo.environment["DESTINATIE_CADRU"], let v = Double(c) { f = v; return }
        if reduceMotion { f = 1; return }
        f = 0
        withAnimation(.easeOut(duration: 1.6)) { f = 1 }
    }
}

/// Inelul unui fir: media celor 4 bare. Punctat în jur = formularea e încă „de definit cu Alex”.
struct Inel: View {
    @Environment(Store.self) private var store
    var profesional: Bool
    var s: CGFloat
    var f: Double

    var body: some View {
        let v = store.medie(profesional: profesional)
        let confirmat = store.firConfirmat(profesional: profesional)
        let directie = store.destinatie?.directie?.fir(profesional)?.randuri ?? []
        let d: CGFloat = directie.isEmpty ? 148 : 128   // cu direcția, inelul cedează loc textului
        VStack(spacing: 0) {
            ZStack {
                Circle().stroke(C.pista(profesional).opacity(profesional ? 1.3 : 1.2), lineWidth: 14 * s)
                if !confirmat {
                    Circle().stroke(C.text.opacity(0.25), style: StrokeStyle(lineWidth: 1, dash: [3, 4]))
                        .padding(-18 * s)
                }
                Circle().trim(from: 0, to: max(0.0001, v * f))
                    .stroke(C.fir(profesional), style: StrokeStyle(lineWidth: 14 * s, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                    .opacity(v * f > 0.002 ? 1 : 0)
                HStack(alignment: .firstTextBaseline, spacing: 3 * s) {
                    Numar(value: v * f * 100, font: F.sora(40 * s, 250)).foregroundStyle(C.text)
                    Text("%").font(F.sora(20 * s, 300)).foregroundStyle(C.muted)
                }
            }
            .frame(width: d * s, height: d * s)
            .padding(18 * s)
            Text(profesional ? "Profesional" : "Personal").font(F.inter(18 * s, 700)).foregroundStyle(C.firText(profesional))
                .padding(.top, 6 * s)
            // Direcția firului (Alex, 2026-12-04): stă sub numele inelului, cu prezență, nu ca legendă.
            ForEach(directie, id: \.self) { r in
                Text(r).font(F.inter(17 * s, 500)).foregroundStyle(C.text)
                    .multilineTextAlignment(.center).fixedSize(horizontal: false, vertical: true)
                    .padding(.top, 3 * s)
            }
            if directie.isEmpty || !confirmat {
                Text(confirmat ? "media celor 4 arii" : "de definit cu Alex").font(F.inter(15 * s)).foregroundStyle(C.muted)
                    .padding(.top, directie.isEmpty ? 2 * s : 4 * s)
            }
        }
        .frame(width: 200 * s)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(profesional ? "Profesional" : "Personal"): \(Int((v * 100).rounded())) la sută. \(directie.joined(separator: " "))")
    }
}

/// Cardul unui fir, cu cele 4 coloane mari care se umplu.
struct CardFir: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var profesional: Bool
    var s: CGFloat
    var f: Double

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Lab(text: profesional ? "Profesional · R1–R4" : "Personal · P1–P4", color: C.firText(profesional))
                .scaleEffect(max(s, 0.85), anchor: .leading)
                .padding(.leading, 8 * s)
            HStack(alignment: .top, spacing: 6 * s) {
                ForEach(store.arii(profesional: profesional)) { a in
                    Coloana(arie: a, s: s, f: f).frame(maxWidth: .infinity)
                }
            }
            .padding(.top, 18 * s)
        }
        .padding(.horizontal, 16 * s).padding(.top, 22 * s).padding(.bottom, 20 * s)
        .background(RoundedRectangle(cornerRadius: 28 * s).fill(.white))
        .overlay(RoundedRectangle(cornerRadius: 28 * s).strokeBorder(C.linie))
        .contentShape(Rectangle())
        .onTapGesture { nav.ecran = .anul }
    }
}

struct Coloana: View {
    @Environment(Store.self) private var store
    var arie: Arie
    var s: CGFloat
    var f: Double

    var body: some View {
        let v = store.valoare(arie)
        let def = !arie.esteConfirmata
        let h = 250 * s, w = 52 * s
        VStack(spacing: 4 * s) {
            ZStack(alignment: .bottom) {
                if def {
                    Capsule().strokeBorder(C.text.opacity(0.2), lineWidth: 1.5)
                        .background(Dungi().clipShape(Capsule()))
                } else {
                    Capsule().fill(C.pista(arie.profesional))
                }
                VStack(spacing: 0) { Spacer(minLength: 0); Rectangle().fill(C.nuanta(arie.profesional)).frame(height: h * (v.gata + v.lucru) * f) }
                VStack(spacing: 0) { Spacer(minLength: 0); Rectangle().fill(C.fir(arie.profesional)).frame(height: h * v.gata * f) }
            }
            .frame(width: w, height: h)
            .clipShape(Capsule())
            .padding(.bottom, 12 * s)
            Text(arie.id).font(F.inter(17 * s, 700)).foregroundStyle(C.firText(arie.profesional))
            Text(arie.titlu).font(F.inter(16 * s, 600)).foregroundStyle(C.text)
                .multilineTextAlignment(.center).lineLimit(3).minimumScaleFactor(0.8)
                .frame(height: 62 * s, alignment: .top)
            Text(store.eticheta(arie))
                .font(F.inter(16 * s, arie.atentie ? 600 : 400))
                .foregroundStyle(arie.atentie ? C.atentie : C.muted)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(arie.id), \(arie.titlu): \(store.eticheta(arie))\(arie.atentie ? ", atenție" : "")")
    }
}

/// Dungi fine pentru ariile încă „de definit”.
struct Dungi: View {
    var body: some View {
        Canvas { ctx, size in
            var y: CGFloat = 6
            while y < size.height {
                ctx.fill(Path(CGRect(x: 0, y: y, width: size.width, height: 2)), with: .color(C.text.opacity(0.035)))
                y += 8
            }
        }
    }
}

/// Semnalul lui Tudor: o singură linie, cu „Vezi luna” și răspunsul lui Alex.
struct SemnalCard: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var semnal: Semnal
    var s: CGFloat

    var body: some View {
        HStack(alignment: .top, spacing: 12 * s) {
            Text("T").font(F.inter(15 * s, 700)).foregroundStyle(.white)
                .frame(width: 32 * s, height: 32 * s).background(Circle().fill(C.pro))
            VStack(alignment: .leading, spacing: 12 * s) {
                Text("\(Text("Tudor:").font(F.inter(17 * s, 650))) \(Text(store.textSemnal(semnal)).font(F.inter(17 * s)))")
                    .foregroundStyle(C.text)
                    .fixedSize(horizontal: false, vertical: true)
                HStack(spacing: 10 * s) {
                    // pașii lunii stau în ACUM, la „<Luna> · toți pașii, în ordine” (fostul ecran al lunii, scos pe 2026-12-19)
                    Button { nav.ecran = .acum; nav.fataAcum = .lista } label: {
                        Text("Vezi pașii lunii").font(F.inter(17 * s, 600)).foregroundStyle(.white)
                            .padding(.horizontal, 16 * s).padding(.vertical, 8 * s)
                            .background(Capsule().fill(C.text))
                    }
                    .buttonStyle(.plain)
                    Button("Ok, ajustăm") { store.raspunde(semnal, "ok, ajustăm") }
                        .buttonStyle(.plain).font(F.inter(15 * s, 500)).foregroundStyle(C.muted)
                    Button("E ok așa") { store.raspunde(semnal, "e ok așa") }
                        .buttonStyle(.plain).font(F.inter(15 * s, 500)).foregroundStyle(C.muted)
                }
            }
        }
        .padding(.horizontal, 20 * s).padding(.vertical, 18 * s)
        .frame(maxWidth: .infinity, alignment: .leading)
        // Textul de pe sticlă stă pe 93 % alb (Ioana, rațiunea v0, punctul 6).
        .background(.white.opacity(0.93), in: .rect(cornerRadius: 24 * s))
        .overlay(RoundedRectangle(cornerRadius: 24 * s).strokeBorder(.white.opacity(0.6)))
        .shadow(color: .black.opacity(0.07), radius: 18 * s, y: 6 * s)
    }
}
