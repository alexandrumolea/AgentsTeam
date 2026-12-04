import SwiftUI

/// Ecranul 3: luna în detaliu (fosta pagină a lui decembrie). Rezultatul de la final de lună,
/// bara pe stări, cele 8 arii, „Azi: ce așteaptă după tine” cu bifa, și harta arii × săptămâni cu filtrul pe owneri.
struct LunaView: View {
    @Environment(Store.self) private var store
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var luna: String
    @State private var f: Double = FaraFereastra.captura == nil ? 0 : 1
    @State private var filtru = "Toți"

    var body: some View {
        // ImageRenderer nu desenează ScrollView: la captură (--ecran luna) conținutul stă direct.
        Group {
            if FaraFereastra.captura != nil { continut } else { ScrollView { continut }.scrollContentBackground(.hidden) }
        }
        .onAppear {
            if reduceMotion { f = 1 } else { withAnimation(.easeOut(duration: 1.2)) { f = 1 } }
        }
    }

    @ViewBuilder private var continut: some View {
            if let l = store.luni[luna] {
                VStack(alignment: .leading, spacing: 0) {
                    HStack(alignment: .top, spacing: 40) {
                        sus(l).frame(maxWidth: .infinity, alignment: .leading)
                        if luna == store.lunaCurenta { AziCard().frame(width: 440) }
                        else { CastiguriCard(luna: luna).frame(width: 440) }
                    }
                    Harta(luna: l, filtru: $filtru).padding(.top, 44)
                }
                .padding(.horizontal, 52).padding(.top, 26).padding(.bottom, 48)
            } else {
                Neplanificata(luna: luna)
            }
    }

    private func subtitlu(_ l: LunaFile) -> String {
        var p = [Zile.luna(luna, an: true)]
        if luna == store.lunaCurenta, let sf = ultimaZi(luna), let z = Calendar.current.dateComponents([.day], from: store.aziData, to: sf).day {
            p.append("mai sunt \(z) de zile")
        } else if store.lunaIncheiata(luna) {
            p.append("încheiată")
        } else {
            p.append("urmează")
        }
        if let a = l.actualizat { p.append("actualizat \(Zile.scurt(a))") }
        return p.joined(separator: " · ")
    }

    private func ultimaZi(_ l: String) -> Date? {
        guard let d = Store.fmt.date(from: l + "-01"),
              let r = Calendar.current.range(of: .day, in: .month, for: d) else { return nil }
        return Calendar.current.date(byAdding: .day, value: r.count - 1, to: d)
    }

    @ViewBuilder
    private func sus(_ l: LunaFile) -> some View {
        let stari = l.pasi.map(store.stare)
        let gata = stari.filter { $0 == .gata }.count
        VStack(alignment: .leading, spacing: 0) {
            Lab(text: subtitlu(l))
            Text(l.rezultat_final ?? "Rezultatul de la final de lună: de definit.")
                .font(F.sora(36, 300)).foregroundStyle(C.text).lineSpacing(4)
                .fixedSize(horizontal: false, vertical: true)
                .padding(.top, 12)
            BaraStari(stari: stari, umplere: f, inaltime: 18).padding(.top, 28)
            HStack(alignment: .firstTextBaseline) {
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Numar(value: Double(gata) * f, font: F.sora(40, 300)).foregroundStyle(C.text)
                    Text("din \(l.pasi.count) pași gata").font(F.inter(18)).foregroundStyle(C.muted)
                }
                Spacer()
                Text("\(stari.filter { $0 == .alex }.count) așteaptă după tine").font(F.inter(18)).foregroundStyle(C.muted)
            }
            .padding(.top, 10)

            Lab(text: "Profesional", color: C.text).padding(.top, 30)
            HStack(spacing: 14) { ForEach(store.arii(profesional: true)) { a in CardArie(arie: a, pasi: l.pasi.filter { $0.arie == a.id }, f: f) } }
                .padding(.top, 10)
            Lab(text: "Personal", color: C.text).padding(.top, 22)
            HStack(spacing: 14) { ForEach(store.arii(profesional: false)) { a in CardArie(arie: a, pasi: l.pasi.filter { $0.arie == a.id }, f: f) } }
                .padding(.top, 10)
        }
    }
}

struct CardArie: View {
    @Environment(Store.self) private var store
    var arie: Arie
    var pasi: [Pas]
    var f: Double

    var body: some View {
        let gata = pasi.filter { store.stare($0) == .gata }.count
        let def = pasi.isEmpty && !arie.esteConfirmata
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Chip(id: arie.id)
                Spacer(minLength: 4)
                if arie.atentie {
                    HStack(spacing: 5) { Circle().fill(C.atentie).frame(width: 7, height: 7); Text("atenție").font(F.inter(14, 600)) }
                        .foregroundStyle(C.atentie).padding(.horizontal, 8).padding(.vertical, 3)
                        .background(Capsule().fill(C.portocaliu.opacity(0.14)))
                }
            }
            Text(arie.titlu).font(F.inter(18, 650)).foregroundStyle(C.text).lineLimit(2)
                .fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 0)
            if pasi.isEmpty {
                Text("de definit").font(F.inter(16)).foregroundStyle(C.muted)
            } else {
                BaraStari(stari: pasi.map(store.stare), umplere: f, inaltime: 6)
                Text("\(gata) din \(pasi.count) gata").font(F.inter(16)).foregroundStyle(C.muted)
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, minHeight: 150, alignment: .topLeading)
        .background(RoundedRectangle(cornerRadius: 18).fill(def ? Color.white.opacity(0.4) : .white))
        .overlay {
            RoundedRectangle(cornerRadius: 18)
                .strokeBorder(C.text.opacity(def ? 0.2 : 0.08), style: StrokeStyle(lineWidth: 1, dash: def ? [4, 4] : []))
        }
    }
}

/// „Azi · ce așteaptă după tine”: rândurile scrise de ședința de dimineață, cu bifa. Plus „+ Câștig”.
struct AziCard: View {
    @Environment(Store.self) private var store
    @State private var castigNou = false

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Lab(text: "Azi · ce așteaptă după tine")
            if let a = store.azi {
                Text(Zile.ziua(a.data)).font(F.sora(36, 300)).foregroundStyle(C.text).padding(.top, 8)
                if a.data != store.aziText {
                    Text("Lista e din \(Zile.scurt(a.data)). Ședința de azi n-a scris-o încă.")
                        .font(F.inter(15)).foregroundStyle(C.atentie).padding(.top, 4)
                }
                VStack(spacing: 10) {
                    ForEach(a.randuri) { r in RandBifa(rand: r) }
                }
                .padding(.top, 18)
            } else {
                Text(Zile.ziua(store.aziText)).font(F.sora(36, 300)).padding(.top, 8)
                Text("Ședința de dimineață n-a scris încă ziua (azi.json).").font(F.inter(16)).foregroundStyle(C.muted).padding(.top, 12)
            }
            Divider().padding(.vertical, 20)
            HStack {
                Lab(text: "Câștiguri luna asta")
                Spacer()
                Button("+ Câștig") { castigNou = true }
                    .buttonStyle(.glass)
                    .font(F.inter(15, 600))
            }
            ListaCastiguri(luna: store.lunaCurenta).padding(.top, 10)
        }
        .padding(24)
        .background(RoundedRectangle(cornerRadius: 26).fill(.white.opacity(0.93)))
        .overlay(RoundedRectangle(cornerRadius: 26).strokeBorder(C.linie))
        .shadow(color: .black.opacity(0.05), radius: 18, y: 6)
        .sheet(isPresented: $castigNou) { CastigNou() }
    }
}

struct RandBifa: View {
    @Environment(Store.self) private var store
    var rand: RandAzi

    var body: some View {
        Button { store.comutaBifa(rand) } label: {
            HStack(alignment: .top, spacing: 14) {
                ZStack {
                    RoundedRectangle(cornerRadius: 7).fill(rand.bifat ? C.pro : .white)
                    RoundedRectangle(cornerRadius: 7).strokeBorder(rand.bifat ? C.pro : C.text.opacity(0.3), lineWidth: 1.5)
                    if rand.bifat { Image(systemName: "checkmark").font(.system(size: 13, weight: .bold)).foregroundStyle(.white) }
                }
                .frame(width: 24, height: 24)
                VStack(alignment: .leading, spacing: 3) {
                    Text(rand.text).font(F.inter(17)).foregroundStyle(rand.bifat ? C.muted : C.text)
                        .strikethrough(rand.bifat, color: C.muted)
                        .multilineTextAlignment(.leading)
                        .fixedSize(horizontal: false, vertical: true)
                    if let t = rand.termen { Text(Zile.scurt(t)).font(F.inter(14)).foregroundStyle(C.muted) }
                }
                Spacer(minLength: 8)
                if let a = rand.arie { Chip(id: a) }
            }
            .padding(.horizontal, 14).padding(.vertical, 12)
            .background(RoundedRectangle(cornerRadius: 14).fill(C.text.opacity(0.035)))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(rand.text)
        .accessibilityValue(rand.bifat ? "bifat" : "nebifat")
        .accessibilityAddTraits(.isToggle)
    }
}

struct ListaCastiguri: View {
    @Environment(Store.self) private var store
    var luna: String
    var body: some View {
        let l = store.castiguri.filter { $0.data.hasPrefix(luna) }.reversed()
        if l.isEmpty {
            Text("Încă niciunul. Ce s-a terminat și a mutat ceva spre destinație?").font(F.inter(15)).foregroundStyle(C.muted)
        } else {
            VStack(alignment: .leading, spacing: 8) {
                ForEach(Array(l)) { c in
                    HStack(alignment: .top, spacing: 8) {
                        Text("✓").font(F.inter(16, 700)).foregroundStyle(C.pro)
                        Text(c.ce).font(F.inter(16)).foregroundStyle(C.text).fixedSize(horizontal: false, vertical: true)
                        Spacer(minLength: 6)
                        if let a = c.arie { Chip(id: a) }
                    }
                }
            }
        }
    }
}

struct CastiguriCard: View {
    var luna: String
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Lab(text: "Câștigurile lunii")
            ListaCastiguri(luna: luna)
        }
        .padding(24)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 26).fill(.white.opacity(0.93)))
        .overlay(RoundedRectangle(cornerRadius: 26).strokeBorder(C.linie))
    }
}

struct CastigNou: View {
    @Environment(Store.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var ce = ""
    @State private var arie = "R1"

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Un câștig nou").font(F.sora(28, 300))
            TextField("Ce s-a terminat și a mutat ceva spre destinație?", text: $ce, axis: .vertical)
                .lineLimit(2...4).textFieldStyle(.roundedBorder).font(F.inter(16))
            Picker("Aria", selection: $arie) {
                ForEach(store.arii) { a in Text("\(a.id) · \(a.titlu)").tag(a.id) }
                Text("Fără arie").tag("")
            }
            HStack {
                Spacer()
                Button("Renunță") { dismiss() }.keyboardShortcut(.cancelAction)
                Button("Adaugă") {
                    store.adaugaCastig(ce: ce.trimmingCharacters(in: .whitespacesAndNewlines), arie: arie.isEmpty ? nil : arie)
                    dismiss()
                }
                .keyboardShortcut(.defaultAction)
                .disabled(ce.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            }
        }
        .padding(28).frame(width: 520)
    }
}

/// Harta lunii: arii × săptămâni, cu filtrul pe owneri.
struct Harta: View {
    @Environment(Store.self) private var store
    var luna: LunaFile
    @Binding var filtru: String

    private var benzi: [(id: String?, nume: String, sub: String?, personal: Bool)] {
        store.arii(profesional: true).map { (Optional($0.id), $0.scurt ?? $0.titlu, nil, false) }
            + [("P1–P4", "Personal", nil, true), (nil, "Fără reper", "termene administrative", false)]
    }

    private var saptAcum: String? {
        luna.saptamani.first { $0.de_la <= store.aziText && store.aziText <= $0.pana_la }?.id
    }

    /// Filtrele pe owneri derulează pe orizontală; la captură stau aliniate la dreapta, tăiate la lățimea rândului.
    @ViewBuilder private func derulare<V: View>(@ViewBuilder _ c: () -> V) -> some View {
        if FaraFereastra.captura != nil {
            Color.clear.frame(height: 40).overlay(alignment: .trailing) { c().fixedSize() }.clipped()
        } else {
            ScrollView(.horizontal, showsIndicators: false) { c() }.fixedSize(horizontal: false, vertical: true)
        }
    }

    var body: some View {
        let owneri = ["Toți"] + Set(luna.pasi.map(\.owner)).sorted { a, b in
            a == "Alex" ? true : b == "Alex" ? false : a.localizedCompare(b) == .orderedAscending
        }
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .center) {
                Text("Harta lunii").font(F.sora(32, 300)).foregroundStyle(C.text)
                Spacer(minLength: 20)
                derulare {
                    HStack(spacing: 8) {
                        ForEach(owneri, id: \.self) { o in
                            let n = o == "Toți" ? luna.pasi.count : luna.pasi.filter { $0.owner == o }.count
                            Button { filtru = o } label: {
                                HStack(spacing: 5) {
                                    Text(o).font(F.inter(16, 500))
                                    Text("\(n)").font(F.inter(16)).opacity(0.6)
                                }
                                .foregroundStyle(filtru == o ? .white : C.text)
                                .padding(.horizontal, 14).padding(.vertical, 7)
                                .background(Capsule().fill(filtru == o ? C.text : .white))
                                .overlay(Capsule().strokeBorder(C.linie))
                            }
                            .buttonStyle(.plain)
                            .accessibilityAddTraits(filtru == o ? .isSelected : [])
                        }
                    }
                }
            }
            HStack(spacing: 16) {
                ForEach(StarePas.allCases, id: \.self) { s in
                    HStack(spacing: 6) { Circle().fill(C.stare(s)).frame(width: 10, height: 10); Text(s.eticheta).font(F.inter(15)).foregroundStyle(C.muted) }
                }
            }
            .padding(.top, 12)

            Grid(horizontalSpacing: 0, verticalSpacing: 0) {
                GridRow {
                    Color.clear.frame(width: 150, height: 1)
                    ForEach(luna.saptamani) { w in
                        VStack(alignment: .leading, spacing: 3) {
                            Text(w.titlu + (w.id == saptAcum ? " · acum" : "")).font(F.inter(16, 650))
                            if let t = w.tema { Text(t).font(F.inter(15)).foregroundStyle(C.muted) }
                        }
                        .foregroundStyle(C.text)
                        .padding(10)
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                        .background(w.id == saptAcum ? C.portocaliu.opacity(0.08) : C.bg)
                        .overlay(alignment: .top) { if w.id == saptAcum { Rectangle().fill(C.portocaliu).frame(height: 3) } }
                        .overlay(alignment: .leading) { Rectangle().fill(C.linie).frame(width: 1) }
                    }
                }
                ForEach(Array(benzi.enumerated()), id: \.offset) { _, b in
                    Divider().gridCellUnsizedAxes(.horizontal)
                    GridRow {
                        VStack(alignment: .leading, spacing: 5) {
                            if let id = b.id { Chip(id: id) }
                            Text(b.nume).font(F.inter(16, 650)).foregroundStyle(C.text)
                            if let s = b.sub { Text(s).font(F.inter(15)).foregroundStyle(C.muted) }
                        }
                        .padding(10)
                        .frame(width: 150, alignment: .topLeading)
                        .frame(maxHeight: .infinity, alignment: .topLeading)
                        ForEach(luna.saptamani) { w in
                            let ps = luna.pasi.filter { p in
                                p.saptamana == w.id && (b.personal ? (p.arie?.hasPrefix("P") ?? false) : p.arie == b.id)
                            }
                            VStack(alignment: .leading, spacing: 6) {
                                ForEach(ps) { p in CardPas(pas: p, cuArie: b.personal, stins: filtru != "Toți" && p.owner != filtru) }
                            }
                            .padding(8)
                            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                            .background(w.id == saptAcum ? C.portocaliu.opacity(0.05) : .clear)
                            .overlay(alignment: .leading) { Rectangle().fill(C.linie).frame(width: 1) }
                        }
                    }
                }
            }
            .background(RoundedRectangle(cornerRadius: 18).fill(.white))
            .clipShape(RoundedRectangle(cornerRadius: 18))
            .overlay(RoundedRectangle(cornerRadius: 18).strokeBorder(C.linie))
            .padding(.top, 12)
        }
    }
}

struct CardPas: View {
    @Environment(Store.self) private var store
    var pas: Pas
    var cuArie: Bool
    var stins: Bool

    var body: some View {
        let s = store.stare(pas)
        let fundal: Color = switch s {
        case .gata: C.pro.opacity(0.07)
        case .lucru: C.cer.opacity(0.20)
        case .alex: C.portocaliu.opacity(0.12)
        case .late: C.stare(.late).opacity(0.08)
        case .todo: C.text.opacity(0.04)
        }
        VStack(alignment: .leading, spacing: 3) {
            Text(pas.text).font(F.inter(15)).foregroundStyle(C.text)
                .strikethrough(s == .gata, color: C.pro.opacity(0.5))
                .fixedSize(horizontal: false, vertical: true)
            Text([pas.owner, Zile.scurt(pas.termen), cuArie ? pas.arie : nil].compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: " · "))
                .font(F.inter(14)).foregroundStyle(C.muted)
        }
        .padding(.horizontal, 9).padding(.vertical, 7)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 9).fill(fundal))
        .overlay(alignment: .leading) { UnevenRoundedRectangle(topLeadingRadius: 9, bottomLeadingRadius: 9).fill(C.stare(s)).frame(width: 3) }
        .opacity(stins ? 0.25 : 1)
        .help(pas.unde_suntem ?? s.eticheta)
        .accessibilityElement(children: .combine)
        .accessibilityValue(s.eticheta)
    }
}

struct Neplanificata: View {
    @Environment(Store.self) private var store
    var luna: String
    var body: some View {
        let r = store.an?.luni.first { $0.luna == luna }
        VStack(alignment: .leading, spacing: 14) {
            Lab(text: "\(Zile.luna(luna, an: true)) · neplanificată încă")
            Text(r?.profesional?.rezultat ?? "Niciun rezultat planificat").font(F.sora(40, 300)).foregroundStyle(C.text)
            Text("Pașii lunii apar aici când Tudor creează fișierul luni/\(luna).json, în ultima săptămână a lunii dinainte.")
                .font(F.inter(17)).foregroundStyle(C.muted)
            CastiguriCard(luna: luna).frame(maxWidth: 520).padding(.top, 20)
        }
        .padding(60)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}
