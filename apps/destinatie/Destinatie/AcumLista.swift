import SwiftUI
import AppKit

// MARK: - Panoul Ședința (stânga)

/// Agenda ședinței de dimineață (sedinte/*.md), doar citire. `{id}` devine insigna cu numărul rândului din listă.
struct PanouSedinta: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.inCaptura) private var captura
    var rezultat: RezultatAcum
    var proxy: ScrollViewProxy
    @State private var descoperite: Set<Int> = []
    @State private var deschise: Set<Int> = []

    private var sedinta: Sedinta? {
        if let id = nav.sedinta, let s = store.sedinte.first(where: { $0.id == id }) { return s }
        return store.sedinte.last
    }

    var body: some View {
        let continut = VStack(alignment: .leading, spacing: 16) {
            if let s = sedinta { corp(s) } else { gol }
        }
        .padding(28)
        .frame(maxWidth: .infinity, alignment: .leading)
        Group {
            if captura { continut.frame(maxHeight: .infinity, alignment: .top).clipped() }
            else { ScrollView { continut } }
        }
        .background(RoundedRectangle(cornerRadius: 28).fill(.white.opacity(0.93)))
        .background(.ultraThinMaterial, in: .rect(cornerRadius: 28))
        .overlay(RoundedRectangle(cornerRadius: 28).strokeBorder(.white.opacity(0.8)))
        .shadow(color: .black.opacity(0.05), radius: 14, y: 5)
    }

    private var gol: some View {
        VStack(alignment: .leading, spacing: 12) {
            Lab(text: "Ședința de dimineață")
            Text("Ședința de azi nu e încă aici.").font(F.sora(26)).foregroundStyle(C.text)
            Text("Rulează în zilele lucrătoare, la 7:30. Lista din dreapta e deja în ordine.")
                .font(F.inter(17)).foregroundStyle(C.muted).fixedSize(horizontal: false, vertical: true)
        }
    }

    @ViewBuilder private func corp(_ s: Sedinta) -> some View {
        let toate = store.sedinte
        let i = toate.firstIndex { $0.id == s.id } ?? 0
        HStack(alignment: .firstTextBaseline) {
            Lab(text: "Ședința de dimineață")
            Spacer()
            HStack(spacing: 6) {
                Button { nav.sedinta = toate[max(0, i - 1)].id } label: { Image(systemName: "chevron.left") }
                    .disabled(i == 0).help("Ședința dinainte")
                Text("\(ziScurta(s.data)), \(s.ora)").font(F.inter(16, 550)).monospacedDigit().foregroundStyle(C.text)
                Button { nav.sedinta = i + 1 < toate.count ? toate[i + 1].id : nil } label: { Image(systemName: "chevron.right") }
                    .disabled(i + 1 >= toate.count).help("Ședința următoare")
            }
            .buttonStyle(.plain).font(.system(size: 14, weight: .semibold)).foregroundStyle(C.muted)
        }
        if s.data != store.aziText {
            Text("Ședința din \(Zile.scurt(s.data)), doar de citit. Numerele din insigne sunt cele de azi.")
                .font(F.inter(15)).foregroundStyle(C.muted)
        }
        // index pe secțiuni
        FlowLayout(spacing: 8) {
            ForEach(s.sectiuni.filter { !esteCeConteaza($0) }) { sec in
                Button { withAnimation { proxy.scrollTo("sec-\(sec.id)", anchor: .top) } } label: {
                    Text(eticheta(sec)).font(F.inter(15, 550)).foregroundStyle(C.text)
                        .padding(.horizontal, 10).padding(.vertical, 4)
                        .background(Capsule().fill(C.text.opacity(0.06)))
                }
                .buttonStyle(.plain)
            }
        }
        if !s.sectiuni.contains(where: { $0.randuri.contains { esteIeri($0.text) } }) { ieriCalculat }
        ForEach(s.sectiuni) { sec in sectiune(sec).id("sec-\(sec.id)") }
    }

    // MARK: Secțiunile

    @ViewBuilder private func sectiune(_ sec: Sedinta.Sectiune) -> some View {
        VStack(alignment: .leading, spacing: 9) {
            HStack(alignment: .firstTextBaseline) {
                Text(sec.titlu).font(F.sora(22, 400)).foregroundStyle(C.text)
                Spacer()
                if esteCoaching(sec) {
                    Button(deschise.contains(sec.id) ? "strânge" : "deschide ›") {
                        if deschise.contains(sec.id) { deschise.remove(sec.id) } else { deschise.insert(sec.id) }
                    }
                    .buttonStyle(.plain).font(F.inter(16, 550)).foregroundStyle(C.pro)
                }
            }
            if esteCeConteaza(sec) {
                ceConteaza
            } else if !esteCoaching(sec) || deschise.contains(sec.id) {
                ForEach(sec.randuri) { r in rand(r, sensibil: sec.sensibil || r.sensibil) }
            }
        }
        .padding(.top, 6)
    }

    @ViewBuilder private func rand(_ r: Sedinta.Rand, sensibil: Bool) -> some View {
        let acoperit = sensibil && !descoperite.contains(r.id)
        HStack(alignment: .firstTextBaseline, spacing: 8) {
            switch r.fel {
            case .punct: Text("•").font(F.inter(17)).foregroundStyle(C.muted)
            case .numar(let n): Text(n).font(F.inter(17, 600)).monospacedDigit().foregroundStyle(C.muted)
            default: EmptyView()
            }
            Text(Sedinta.inline(r.text))
                .font(r.fel == .subtitlu ? F.inter(17, 650) : F.inter(17))
                .foregroundStyle(r.text.hasPrefix("Recomandăm") ? C.pro : C.text)
                .fixedSize(horizontal: false, vertical: true)
                .blur(radius: acoperit ? 6 : 0)
                .onTapGesture { if sensibil { descoperite.insert(r.id) } }
                .help(acoperit ? "Clic ca să vezi textul" : "")
            Spacer(minLength: 0)
            if let leg = r.leg { insigna(leg) }
        }
        .padding(esteIeri(r.text) ? 10 : 0)
        .background { if esteIeri(r.text) { RoundedRectangle(cornerRadius: 12).fill(C.pro.opacity(0.06)) } }
        .accessibilityElement(children: .combine)
        .accessibilityLabel(acoperit ? "Text ascuns, de sănătate" : r.text)
    }

    /// Insigna unui `{id}`: numărul rândului din listă (clic = derulează și luminează), ✓ dacă e făcut.
    @ViewBuilder private func insigna(_ id: String) -> some View {
        let rand = rezultat.benzi.flatMap(\.randuri).first { $0.e.id == id }
        let el = store.elemente().first { $0.id == id }
        if store.listaObiceiuri.contains(where: { $0.id == id }) {
            BifaRotunda(bifat: store.bifeObicei(id).zile.contains(store.aziText), marime: 22).help("Obicei")
        } else if el?.stare == "gata" || (el?.alexFacut != nil) {
            ZStack { Circle().fill(C.pro); Image(systemName: "checkmark").font(.system(size: 10, weight: .bold)).foregroundStyle(.white) }
                .frame(width: 22, height: 22).help("Făcut")
        } else if let rand {
            Button {
                withAnimation(.easeInOut(duration: 0.35)) { proxy.scrollTo("rand-\(id)", anchor: .center) }
                nav.lumineaza = id
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { if nav.lumineaza == id { withAnimation { nav.lumineaza = nil } } }
            } label: {
                Text("\(rand.numar)").font(F.inter(13, 700)).monospacedDigit().foregroundStyle(C.pro)
                    .frame(minWidth: 22, minHeight: 22).padding(.horizontal, rand.numar > 9 ? 3 : 0)
                    .background(Capsule().fill(C.pro.opacity(0.10)))
            }
            .buttonStyle(.plain).help("Rândul \(rand.numar) din listă")
            .accessibilityLabel("Rândul \(rand.numar) din listă")
        } else if el != nil {
            Image(systemName: "line.3.horizontal.decrease").font(.system(size: 11)).foregroundStyle(C.muted)
                .frame(width: 22, height: 22).help("Ascuns de filtru")
        }
    }

    /// „Ce contează cel mai mult azi”: nu repetă pașii, trimite la rândurile din listă și la filtrul „Azi”.
    private var ceConteaza: some View {
        let n = rezultat.benzi.first { $0.id == "azi" }?.randuri.count ?? 0
        return VStack(alignment: .leading, spacing: 8) {
            Text(n == 0 ? "Azi nu ai nimic legat de ședință în listă." : n == 1 ? "Rândul 1 din listă, înainte de orice." : "Rândurile 1–\(n) din listă, în ordinea asta.")
                .font(F.inter(17)).foregroundStyle(C.text)
            if !nav.filtru.azi {
                Button("Doar ce e azi, din ședință ›") { nav.filtru.azi = true }
                    .buttonStyle(.plain).font(F.inter(16, 600)).foregroundStyle(C.pro)
            }
        }
    }

    /// Dacă ședința nu are rândul „Ieri:”, aplicația îl calculează din bifele de ieri. Ton neutru.
    private var ieriCalculat: some View {
        let ieri = ZileAcum.plus(store.aziText, -1)
        let el = store.elemente().filter { $0.stare == "gata" && $0.inchis?.peZi == true && $0.inchis?.data == ieri }
        let tu = el.filter { $0.owner == "alex" || $0.owner == "alex+andreea" }.count
        let ob = store.listaObiceiuri
        let fob = ob.filter { store.bifeObicei($0.id).zile.contains(ieri) }.count
        var t = tu == 0 ? "Ieri: nimic închis de tine" : "Ieri: ai închis \(tu)"
        t += ", echipa a închis \(el.count - tu)."
        if !ob.isEmpty { t += " Obiceiuri: \(fob) din \(ob.count)." }
        return Text(t).font(F.inter(16)).foregroundStyle(C.text)
            .padding(10).frame(maxWidth: .infinity, alignment: .leading)
            .background(RoundedRectangle(cornerRadius: 12).fill(C.pro.opacity(0.06)))
    }

    private func esteIeri(_ t: String) -> Bool { t.hasPrefix("Ieri:") || t.hasPrefix("**Ieri:**") || t.hasPrefix("**Ieri**") }
    private func esteCeConteaza(_ s: Sedinta.Sectiune) -> Bool { s.titlu.lowercased().hasPrefix("ce contează") }
    private func esteCoaching(_ s: Sedinta.Sectiune) -> Bool { s.titlu.lowercased().contains("coaching") }
    private func eticheta(_ s: Sedinta.Sectiune) -> String {
        let n = s.randuri.filter { $0.fel != .subtitlu && $0.fel != .paragraf }.count
        let t = s.titlu.components(separatedBy: CharacterSet(charactersIn: "(:,")).first?.trimmingCharacters(in: .whitespaces) ?? s.titlu
        var w = t.split(separator: " ").prefix(2).map(String.init)
        if w.count == 2, w[1].count <= 4 || ["noastre", "gata"].contains(w[1]) { w.removeLast() }
        let scurt = w.joined(separator: " ")
        return n > 0 ? "\(scurt) \(n)" : scurt
    }
    private func ziScurta(_ s: String) -> String { Zile.ziua(s).components(separatedBy: ",").first?.lowercased() ?? s }
}

// MARK: - Lista lunii (dreapta)

struct ListaLunii: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.inCaptura) private var captura
    var rezultat: RezultatAcum
    var elemente: [Element]
    var cel: Celebrare
    /// „+1 săpt”: rândul trece dintr-o bandă în alta; aceeași identitate face mișcarea în locul unei dispariții.
    @Namespace private var randuri
    private var desfacute: Set<String> { nav.desfacute }

    var body: some View {
        let luna = Zile.luna(store.lunaCurenta)
        VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .firstTextBaseline) {
                Lab(text: "\(luna) · toți pașii, în ordine")
                Spacer()
                Group {
                    if nav.filtru.gol {
                        Text("**\(rezultat.deschise)** pași deschiși")
                    } else {
                        Text("**\(rezultat.deschise)** din \(rezultat.toate) pași")
                    }
                }
                .font(F.inter(17)).foregroundStyle(C.text).monospacedDigit()
            }
            BaraFiltre(rezultat: rezultat, elemente: elemente)
            Divider().overlay(C.linie)
            let lista = VStack(alignment: .leading, spacing: 0) { benzi }.padding(.bottom, 12)
            if captura {
                lista.background(Cadru(id: "lista")).offset(y: -nav.derulatCaptura)
                    .frame(maxHeight: .infinity, alignment: .top).background(Cadru(id: "lista-vedere")).clipped()
            }
            else {
                ScrollViewReader { p in
                    ScrollView { lista }
                        .onChange(of: nav.deruleaza) { _, id in
                            guard let id else { return }
                            // după ce pasul a coborât: lista îl aduce în vedere
                            DispatchQueue.main.asyncAfter(deadline: .now() + 0.45) {
                                withAnimation(.easeInOut(duration: 0.4)) { p.scrollTo("rand-\(id)", anchor: UnitPoint(x: 0.5, y: 0.4)) }
                                nav.deruleaza = nil
                            }
                        }
                }
            }
        }
        .padding(.horizontal, 26).padding(.top, 22)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(RoundedRectangle(cornerRadius: 28).fill(.white))
        .overlay(RoundedRectangle(cornerRadius: 28).strokeBorder(C.linie))
        .shadow(color: .black.opacity(0.05), radius: 14, y: 5)
    }

    @ViewBuilder private var benzi: some View {
        if rezultat.benzi.isEmpty {
            VStack(alignment: .leading, spacing: 10) {
                Text(rezultat.toate == 0 ? "Luna nu are pași deschiși." : "Nimic pe filtrul ăsta.").font(F.sora(26)).foregroundStyle(C.text)
                if !nav.filtru.gol {
                    Button("Resetează filtrele") { nav.filtru = Filtru() }.buttonStyle(.plain).font(F.inter(17, 600)).foregroundStyle(C.pro)
                }
                linieFacutAzi
            }
            .padding(.top, 18)
        }
        ForEach(rezultat.benzi) { b in banda(b) }
        if nav.filtru.azi && !rezultat.benzi.isEmpty {
            HStack(spacing: 6) {
                Text("Restul lunii e ascuns de filtru.").foregroundStyle(C.muted)
                Button("Arată toată luna") { nav.filtru.azi = false }.buttonStyle(.plain).fontWeight(.semibold).foregroundStyle(C.pro)
            }
            .font(F.inter(17)).padding(.leading, 44).padding(.top, 14)
        }
    }

    @ViewBuilder private func banda(_ b: BandaAcum) -> some View {
        let strans = (b.id == "mai-tarziu" || b.id == "board") && !desfacute.contains(b.id)
        let limita: Int = desfacute.contains(b.id) ? .max : ["azi", "urma", "maine"].contains(b.id) ? .max : b.id == "saptamana" ? 5 : 2
        let arata = strans ? [] : Array(b.randuri.prefix(limita))
        VStack(alignment: .leading, spacing: 0) {
            antet(b, strans: strans)
            ForEach(arata) { r in
                RandLista(r: r, banda: b.id, cel: cel, ns: randuri)
                    .id("rand-\(r.e.id)")
                    .transition(.asymmetric(insertion: .opacity, removal: .opacity.combined(with: .scale(scale: 1, anchor: .top))))
            }
            if !strans && b.randuri.count > arata.count {
                Button("încă \(b.randuri.count - arata.count) ›") { nav.desfacute.insert(b.id) }
                    .buttonStyle(.plain).font(F.inter(16, 600)).foregroundStyle(C.pro).padding(.leading, 78).padding(.vertical, 6)
            }
            if b.id == "azi" {
                if rezultat.ascunseAzi > 0 {
                    Text(rezultat.ascunseAzi == 1 ? "1 rând din ședință e ascuns de filtru." : "\(rezultat.ascunseAzi) rânduri din ședință sunt ascunse de filtru.")
                        .font(F.inter(16)).foregroundStyle(C.muted).padding(.leading, 78).padding(.top, 4)
                }
                linieFacutAzi.padding(.leading, 78)
            }
            if b.id == "urma" && nav.filtru.perioada != "urma" && rezultat.urmaToate > b.randuri.count {
                Text("\(rezultat.urmaToate) rămase din urmă, cu tot ce e ascuns de filtru.").font(F.inter(16)).foregroundStyle(C.muted).padding(.leading, 78)
            }
        }
        .padding(.bottom, 10)
        .background(alignment: .leading) {
            // șina
            Rectangle().fill(C.muted.opacity(0.25)).frame(width: 2).padding(.leading, 13)
        }
    }

    private func antet(_ b: BandaAcum, strans: Bool) -> some View {
        let (nume, sub) = titlu(b.id)
        let ale = b.randuri.filter { $0.e.alMeu }.count
        return HStack(alignment: .firstTextBaseline, spacing: 12) {
            ZStack {
                if b.id == "azi" {
                    Circle().fill(C.portocaliu.opacity(0.25)).frame(width: 24, height: 24)
                    Circle().fill(C.portocaliu).frame(width: 14, height: 14)
                } else {
                    Circle().fill(.white).frame(width: 14, height: 14)
                    Circle().strokeBorder(C.muted.opacity(0.5), lineWidth: 2).frame(width: 14, height: 14)
                }
            }
            .frame(width: 28).alignmentGuide(.firstTextBaseline) { $0[VerticalAlignment.center] + 6 }
            Text(nume).font(F.sora(26, 350)).foregroundStyle(C.text)
            if let sub { Text(sub).font(F.inter(16)).foregroundStyle(C.muted).lineLimit(1) }
            Spacer()
            Text(ale == b.randuri.count || ale == 0 ? "\(b.randuri.count)" : "\(b.randuri.count), \(ale) ale tale")
                .font(F.inter(16)).monospacedDigit().foregroundStyle(C.muted)
            if b.id == "mai-tarziu" || b.id == "board" {
                Button(strans ? "arată ›" : "strânge") {
                    if strans { nav.desfacute.insert(b.id) } else { nav.desfacute.remove(b.id) }
                }
                .buttonStyle(.plain).font(F.inter(16, 600)).foregroundStyle(C.pro)
            }
        }
        .padding(.top, 18).padding(.bottom, 8)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
    }

    private func titlu(_ id: String) -> (String, String?) {
        let Z = store.zileAcum
        switch id {
        case "azi": return ("Azi", Zile.ziua(Z.azi).lowercased())
        case "urma": return ("Rămase din urmă", "ședința le dă o dată nouă")
        case "maine": return ("Mâine", Zile.ziua(Z.maine).lowercased())
        case "saptamana": return ("Săptămâna asta", "până \(Zile.ziua(Z.sapt.pana_la).lowercased())")
        case "fara-data": return ("Fără dată", "în \(Zile.luna(Z.luna).lowercased())")
        case "mai-tarziu": return ("Mai târziu", "după luna asta")
        case "board": return ("De pe board-uri", "WISE și Health, doar citire")
        default:
            let s = Z.saptamani.first { "sapt:\($0.id)" == id }
            return ("Săptămâna \(s?.titlu ?? String(id.dropFirst(5)))", s?.tema)
        }
    }

    /// „1 făcut azi: <titlu>. Tudor îl primește. Anulează ⌘Z”: rămâne toată ziua; singurul loc de undo.
    @ViewBuilder private var linieFacutAzi: some View {
        let z = store.aziText
        let azi = elemente.filter { $0.stare == "gata" && $0.inchis?.data == z && $0.inchis?.peZi == true && ($0.owner == "alex" || $0.owner == "alex+andreea" || $0.esteSintetic) }
        let parti = elemente.filter { $0.alexFacut == z && $0.stare != "gata" }
        let n = azi.count + parti.count
        if n > 0 {
            let ultim = nav.anulari.last(where: \.eBifa)
            HStack(spacing: 6) {
                Image(systemName: "checkmark.circle.fill").foregroundStyle(C.pro)
                Text(n == 1 ? "1 făcut azi: \(AntetAcum.scurt((azi.first ?? parti.first)!.text)). Tudor îl primește." : "\(n) făcute azi. Tudor le primește.")
                    .foregroundStyle(C.text)
                if let ultim {
                    Button { anuleaza(ultim) } label: { Text("Anulează ⌘Z").fontWeight(.semibold) }
                        .buttonStyle(.plain).foregroundStyle(C.pro)
                        .help("Anulează: \(ultim.text)")
                }
            }
            .font(F.inter(16)).padding(.top, 10)
        }
    }

    private func anuleaza(_ a: Scrieri.Anulare) {
        do {
            try nav.anuleaza(a, store: store)
            AccessibilityNotification.Announcement("Anulat: \(a.text)").post()
        } catch { NSSound.beep() }
    }
}

// MARK: - Un rând din listă

struct RandLista: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.arataSensibil) private var arataSensibil
    var r: RandAcum
    var banda: String
    var cel: Celebrare
    var ns: Namespace.ID
    @State private var hover = false
    @State private var detaliu = false

    private var e: Element { r.e }
    private var bifat: Bool {
        if let id = cel.testId, id == e.id, let t = cel.testT { return t > 0 }
        return cel.inCurs.contains(e.id)
    }
    private var text: String { e.sensibil && !arataSensibil ? "Pas de sănătate" : e.text }

    var body: some View {
        let Z = store.zileAcum
        HStack(alignment: .center, spacing: 0) {
            Text("\(r.numar)").font(F.sora(24, 300)).monospacedDigit().foregroundStyle(C.pro)
                .frame(width: 44, alignment: .trailing).padding(.trailing, 8)
            Group {
                if e.areCasuta { casuta } else {
                    Circle().fill(C.muted.opacity(0.45)).frame(width: 7, height: 7).help("Îl închide \(e.ownerNume ?? "owner-ul")")
                }
            }
            .frame(width: 34)
            HStack(spacing: 0) {
                VStack(alignment: .leading, spacing: 3) {
                    Text(text).font(F.inter(18)).foregroundStyle(C.text).lineLimit(1).truncationMode(.tail)
                    if !r.motive.isEmpty { motive }
                }
                .padding(.leading, 6)
                Spacer(minLength: 10)
            }
            // Drop și „+1 săpt”: la hover, peste capătul textului (lista rămâne curată, nimic nu se mută)
            .overlay(alignment: .trailing) { if arataActiuni { actiuni.transition(.opacity) } }
            if let a = e.arie { Chip(id: a).padding(.trailing, 10) }
            Text(termen(Z)).font(F.inter(16)).monospacedDigit()
                .foregroundStyle((e.termen ?? "9999") <= Z.azi ? C.atentie : C.muted)
                .frame(width: 64, alignment: .trailing).padding(.trailing, 14)
            HStack(spacing: 7) {
                Avatar(owner: e.owner, nume: e.ownerNume)
                Text(prenume).font(F.inter(16)).foregroundStyle(C.text).lineLimit(1)
                Circle().fill(punctStare).frame(width: 8, height: 8).help(e.stare)
            }
            .frame(width: 132, alignment: .leading)
        }
        .frame(minHeight: 64)
        .padding(.trailing, 6)
        .background(RoundedRectangle(cornerRadius: 12).fill(fundal))
        .background { if bifat { RoundedRectangle(cornerRadius: 12).fill(C.piersica.opacity(0.35)).blur(radius: 12) } }
        .background(Cadru(id: "rand-\(e.id)"))
        .opacity(banda == "urma" && !aprins ? 0.7 : 1)
        .contentShape(Rectangle())
        .onHover { h in withAnimation(.easeOut(duration: 0.12)) { hover = h } }
        .onTapGesture { detaliu = true }
        .popover(isPresented: $detaliu, arrowEdge: .leading) { DetaliuElement(e: e, motive: r.motive) }
        .contextMenu {
            if e.areCasuta {
                Button(e.parteaMea ? "Am făcut partea mea" : "Marchează ca făcut") { bifeaza() }
                Divider()
            }
            if poateAmana { Button("+1 săpt") { amana() } }
            if poateLasa { Button("Drop") { lasa() } }
        }
        .matchedGeometryEffect(id: e.id, in: ns)
        .accessibilityElement(children: .contain)
        .accessibilityLabel("\(r.numar). \(text). \(r.motive.joined(separator: ", ")). \(e.ownerNume ?? "de clasificat"), \(termen(Z))")
        .accessibilityAction(named: "+1 săpt") { if poateAmana { amana() } }
        .accessibilityAction(named: "Drop") { if poateLasa { lasa() } }
    }

    // MARK: Drop și „+1 săpt” (D-126)

    /// Pe pașii din Destinație (și ai agenților); pe board-uri, nimic. Rândurile din azi.json fără pas: doar Drop.
    private var poateLasa: Bool { e.sursa == "destinatie" }
    private var poateAmana: Bool { e.sursa == "destinatie" && !e.esteSintetic }
    /// Rândul de sub mouse (sau cel cerut cu `--hover` în capturi).
    private var aprins: Bool { hover || nav.hoverTest == e.id }
    private var arataActiuni: Bool { poateLasa && aprins && !bifat }

    private var actiuni: some View {
        HStack(spacing: 6) {
            if poateAmana {
                ButonRand(text: "+1 săpt", ajutor: "Amână o săptămână", fa: amana)
            }
            ButonRand(text: "Drop", ajutor: "Renunț la pas", stins: true, fa: lasa)
        }
        .padding(.leading, 48).padding(.trailing, 8)
        .frame(maxHeight: .infinity)
        .background {
            // se topește peste capătul textului, în culoarea rândului de sub mouse
            LinearGradient(stops: [.init(color: .white.opacity(0), location: 0), .init(color: .white, location: 0.45)],
                           startPoint: .leading, endPoint: .trailing)
                .overlay(LinearGradient(stops: [.init(color: C.pro.opacity(0), location: 0), .init(color: C.pro.opacity(0.04), location: 0.45)],
                                        startPoint: .leading, endPoint: .trailing))
        }
    }

    private func lasa() { ActiuniAcum.lasa(e, store: store, nav: nav, reduceMotion: reduceMotion) }
    private func amana() { ActiuniAcum.amana(e, store: store, nav: nav, reduceMotion: reduceMotion) }

    private var fundal: Color {
        if nav.lumineaza == e.id { return C.piersica.opacity(0.35) }
        return aprins ? C.pro.opacity(0.04) : .clear
    }

    private var prenume: String {
        let n = e.numeOwner
        return n.components(separatedBy: " ").first ?? n
    }

    private var punctStare: Color {
        if e.stare == ASTEAPTA { return C.portocaliu }
        if e.stare == "în lucru" { return C.pro }
        return Color(hex: 0xC9CCD6)
    }

    private var motive: some View {
        HStack(spacing: 0) {
            ForEach(Array(r.motive.enumerated()), id: \.offset) { i, m in
                if i > 0 { Text(" · ").foregroundStyle(C.muted) }
                Text(m).fontWeight(m == "din ședință" ? .semibold : .regular).foregroundStyle(culoare(m))
            }
        }
        .font(F.inter(16)).lineLimit(1)
    }

    private func culoare(_ m: String) -> Color {
        if m == "din ședință" { return C.text }
        if m == "termen azi" || m.hasSuffix("te așteaptă") || m.hasPrefix("din ") { return C.atentie }
        if m.hasPrefix("aria") || m == "fixat de Tudor" || m == "ai făcut partea ta" { return C.pro }
        return C.muted
    }

    private func termen(_ Z: ZileAcum) -> String {
        guard let t = e.termen else { return "" }
        if t == Z.azi { return "azi" }
        if t == Z.maine { return "mâine" }
        if t > Z.azi && t <= Z.sapt.pana_la { return Zile.ziua(t).components(separatedBy: ",").first?.lowercased() ?? Zile.scurt(t) }
        return Zile.scurt(t)
    }

    // MARK: Bifa și celebrarea „În vas”

    private var casuta: some View {
        Button { bifeaza() } label: {
            ZStack {
                RoundedRectangle(cornerRadius: 7).fill(bifat ? C.pro : .white)
                RoundedRectangle(cornerRadius: 7).strokeBorder(bifat ? C.pro : (e.parteaMea ? C.portocaliu : C.text.opacity(0.3)), lineWidth: 1.5)
                if bifat {
                    Image(systemName: "checkmark").font(.system(size: 13, weight: .bold)).foregroundStyle(.white)
                        .transition(.symbolEffect(.drawOn))
                }
            }
            .frame(width: 24, height: 24)
            .frame(width: 34, height: 44).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .help(e.parteaMea ? "Am făcut partea mea (\(e.ownerNume ?? "owner-ul") continuă)" : "Marchează ca făcut")
        .accessibilityLabel(e.parteaMea ? "Am făcut partea mea" : "Marchează ca făcut")
    }

    private func bifeaza() {
        guard !bifat else { return }
        let el = e
        let parte = el.parteaMea
        if reduceMotion {
            scrie(el, parte: parte, animatie: .easeOut(duration: 0.25))
            return
        }
        withAnimation(.easeOut(duration: 0.3)) { _ = cel.inCurs.insert(el.id) }
        DispatchQueue.main.asyncAfter(deadline: .now() + Celebrare.umplere) {
            if parte {
                scrie(el, parte: true, animatie: .spring(response: 0.35, dampingFraction: 0.9))
                cel.inCurs.remove(el.id)
                withAnimation { cel.deblocat = Date() }
                DispatchQueue.main.asyncAfter(deadline: .now() + 2.2) { withAnimation { cel.deblocat = nil } }
                return
            }
            // picătura pleacă din rând; vasul ține nivelul vechi până aterizează
            let de = CadreAcum.r["rand-\(el.id)"].map { CGPoint(x: $0.minX + 70, y: $0.midY) } ?? .zero
            if cel.nivelVechi == nil { cel.nivelVechi = CardVas.fractii(store: store, filtru: nav.filtru).0 }
            cel.inZbor += 1
            cel.picaturi.append(.init(id: el.id, de: de, culoare: Celebrare.culoare(el.categorie), start: Date()))
            scrie(el, parte: false, animatie: .spring(response: 0.35, dampingFraction: 0.9))
            cel.inCurs.remove(el.id)
            DispatchQueue.main.asyncAfter(deadline: .now() + Celebrare.zbor) {
                cel.picaturi.removeAll { $0.id == el.id }
                cel.inZbor -= 1
                NSHapticFeedbackManager.defaultPerformer.perform(.levelChange, performanceTime: .now)
                withAnimation(.easeOut(duration: 0.4)) {
                    cel.aterizare = Date()
                    if cel.inZbor == 0 { cel.nivelVechi = nil }
                }
            }
        }
    }

    private func scrie(_ el: Element, parte: Bool, animatie: Animation) {
        do {
            var a: Scrieri.Anulare?
            try withAnimation(animatie) { a = try store.bifeaza(el) }
            if let a { nav.anulari.append(a) }
            AccessibilityNotification.Announcement(parte ? "Am făcut partea mea: \(el.text)" : "Făcut: \(el.text)").post()
        } catch {
            cel.inCurs.remove(el.id)
            NSSound.beep()
        }
    }
}

/// Drop și „+1 săpt” (D-126): aceeași cale pentru butoanele din rând, meniul contextual, VoiceOver și proba live.
enum ActiuniAcum {
    /// Drop: pasul iese liniștit din listă (fără vas); toast „Lăsat · Anulează”.
    @MainActor
    static func lasa(_ el: Element, store: Store, nav: Nav, reduceMotion: Bool) {
        do {
            var a: Scrieri.Anulare?
            try withAnimation(reduceMotion ? nil : .easeOut(duration: 0.28)) { a = try store.lasa(el) }
            guard let a else { return }
            nav.anulari.append(a)
            nav.arataToast("Lăsat", a)
            AccessibilityNotification.Announcement("Lăsat: \(el.sensibil ? "Pas de sănătate" : el.text)").post()
        } catch { NSSound.beep(); ProbaLive.jurnal("EROARE lasa: \(error)") }
    }

    /// „+1 săpt”: pasul coboară în banda nouă (aceeași identitate, deci se mută, nu dispare), banda se desface, lista îl
    /// aduce în vedere și îl luminează; toast „Mutat în … · Anulează”.
    @MainActor
    static func amana(_ el: Element, store: Store, nav: Nav, reduceMotion: Bool) {
        do {
            var rez: (Scrieri.Anulare, String?)?
            try withAnimation(reduceMotion ? .easeOut(duration: 0.2) : .spring(response: 0.5, dampingFraction: 0.86)) {
                rez = try store.amana(el)
                if let b = rez?.1 { nav.desfacute.insert(b) }
            }
            guard let (a, b) = rez else { return }
            nav.anulari.append(a)
            let t = Store.mutatIn(b, store.zileAcum)
            nav.arataToast(t, a)
            if b != nil {
                nav.lumineaza = el.id
                nav.deruleaza = el.id
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.6) { if nav.lumineaza == el.id { withAnimation { nav.lumineaza = nil } } }
            }
            AccessibilityNotification.Announcement(t).post()
        } catch { NSSound.beep(); ProbaLive.jurnal("EROARE amana: \(error)") }
    }
}

/// Un buton mic din rând (Drop, „+1 săpt”): capsulă albă, ca filtrele; `stins` = text mai discret până la hover.
struct ButonRand: View {
    var text: String
    var ajutor: String
    var stins = false
    var fa: () -> Void
    @State private var hover = false

    var body: some View {
        Button(action: fa) {
            Text(text).font(F.inter(15, 600))
                .foregroundStyle(stins && !hover ? C.muted : C.text)
                .padding(.horizontal, 12).frame(height: 30)
                .background(Capsule().fill(hover ? Color(hex: 0xF2F3F8) : .white))
                .overlay(Capsule().strokeBorder(C.text.opacity(hover ? 0.28 : 0.15)))
                .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .onHover { hover = $0 }
        .help(ajutor)
    }
}

/// Fișa pasului, la clic pe rând: textul întreg, unde suntem, owner, termen, motive.
struct DetaliuElement: View {
    @Environment(\.arataSensibil) private var arataSensibil
    var e: Element
    var motive: [String]

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                Lab(text: e.id)
                if let a = e.arie { Chip(id: a) }
                Spacer()
                Text(e.stare).font(F.inter(15)).foregroundStyle(C.muted)
            }
            Text(e.sensibil && !arataSensibil ? "Pas de sănătate" : e.text).font(F.inter(18, 550)).foregroundStyle(C.text)
                .fixedSize(horizontal: false, vertical: true)
            if let u = e.undeSuntem, !(e.sensibil && !arataSensibil) {
                Text(u).font(F.inter(16)).foregroundStyle(C.muted).fixedSize(horizontal: false, vertical: true)
            }
            if let b = e.blocat { Text(b).font(F.inter(16)).foregroundStyle(C.atentie) }
            Divider()
            HStack(spacing: 14) {
                Text(e.ownerNume ?? "de clasificat")
                if let t = e.termen { Text("termen \(Zile.scurt(t))") }
                if let s = e.saptamana { Text(s) }
                if e.sursa != "destinatie" { Text(e.sursa == "wise" ? "board WISE" : "board Health") }
            }
            .font(F.inter(15)).foregroundStyle(C.muted)
            if !motive.isEmpty { Text("De ce aici: \(motive.joined(separator: ", ")).").font(F.inter(15)).foregroundStyle(C.muted) }
            if let n = e.amanat, n > 0 { Text(n == 1 ? "Amânat o dată." : "Amânat de \(n) ori.").font(F.inter(15)).foregroundStyle(n > 1 ? C.atentie : C.muted) }
            if e.parteaMea { Text("Bifa înseamnă „am făcut partea mea”: pasul rămâne la \(e.ownerNume ?? "owner").").font(F.inter(15)).foregroundStyle(C.muted) }
        }
        .padding(18).frame(width: 420, alignment: .leading)
    }
}

// MARK: - Bara de filtre (Radu, secțiunea 3; Ioana, secțiunea 3)

struct BaraFiltre: View {
    @Environment(Store.self) private var store
    @Environment(Nav.self) private var nav
    var rezultat: RezultatAcum
    var elemente: [Element]
    /// În coș: doar Ale mele, Cine, Departament, Categorie.
    var cos = false
    @State private var deschis: String?

    var body: some View {
        @Bindable var nav = nav
        FlowLayout(spacing: 8, rand: 8) {
            rapid("Ale mele", cos ? nil : rezultat.aleMele, activ: nav.filtru.ale_mele) { nav.filtru.ale_mele.toggle() }
            if !cos {
                rapid("Azi, din ședință", rezultat.azi, activ: nav.filtru.azi) { nav.filtru.azi.toggle() }
            }
            Rectangle().fill(C.linie).frame(width: 1, height: 26).padding(.horizontal, 4)
            meniu("cine", "Cine", valori: nav.filtru.owner.map(numeOm), sterge: { nav.filtru.owner = [] }) { listaOameni }
            meniu("dep", "Departament", valori: nav.filtru.departament.map(numeDep), sterge: { nav.filtru.departament = [] }) { listaDepartamente }
            if !cos {
                meniu("cand", "Când", valori: nav.filtru.perioada.map { [numePerioada($0)] } ?? [], sterge: { nav.filtru.perioada = nil; nav.filtru.de_la = nil; nav.filtru.pana_la = nil }) { listaCand }
            }
            meniu("cat", "Categorie", valori: nav.filtru.categorie, sterge: { nav.filtru.categorie = [] }) {
                lista(["profesional", "personal", "administrativ"], \.categorie) { $0.capitalized }
            }
            if !cos {
                meniu("arie", "Arie", valori: nav.filtru.arie.map { $0 == "fara" ? "fără arie" : $0 }, sterge: { nav.filtru.arie = [] }) {
                    lista(["R1", "R2", "R3", "R4", "P1", "P2", "P3", "P4", "fara"], \.arie) { $0 == "fara" ? "Fără arie" : $0 }
                }
                meniu("stare", "Stare", valori: nav.filtru.stare, sterge: { nav.filtru.stare = [] }) {
                    lista(["de făcut", "în lucru", ASTEAPTA, "întârziat", "blocat"], \.stare) { $0.prefix(1).uppercased() + $0.dropFirst() }
                }
                meniu("sursa", "Sursa", valori: nav.filtru.sursa.map(numeSursa), sterge: { nav.filtru.sursa = [] }) {
                    lista(["destinatie", "wise", "health"], \.sursa, nume: numeSursa)
                }
            }
            if !nav.filtru.gol {
                Button("Resetează") { nav.filtru = Filtru() }.buttonStyle(.plain).font(F.inter(16, 600)).foregroundStyle(C.pro).padding(.leading, 4)
            }
        }
    }

    // MARK: Capsulele

    private func rapid(_ t: String, _ n: Int?, activ: Bool, _ fa: @escaping () -> Void) -> some View {
        Button(action: fa) {
            HStack(spacing: 6) {
                if activ { Image(systemName: "checkmark").font(.system(size: 12, weight: .bold)) }
                Text(t).font(F.inter(16, 550))
                if let n { Text("\(n)").font(F.inter(16)).monospacedDigit().opacity(0.75) }
            }
            .foregroundStyle(activ ? .white : C.text)
            .padding(.horizontal, 14).frame(height: 32)
            .background(Capsule().fill(activ ? C.text : C.text.opacity(0.06)))
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(activ ? .isSelected : [])
    }

    private func meniu<V: View>(_ id: String, _ t: String, valori: [String], sterge: @escaping () -> Void, @ViewBuilder _ continut: @escaping () -> V) -> some View {
        let activ = !valori.isEmpty
        return HStack(spacing: 6) {
            Button { deschis = id } label: {
                HStack(spacing: 5) {
                    if activ {
                        Text("\(t):").font(F.inter(16)).foregroundStyle(C.text)
                        Text(valori.count > 2 ? "\(valori[0]) +\(valori.count - 1)" : valori.joined(separator: ", ")).font(F.inter(16, 650)).foregroundStyle(C.text).lineLimit(1)
                    } else {
                        Text(t).font(F.inter(16)).foregroundStyle(C.text)
                        Image(systemName: "chevron.down").font(.system(size: 10, weight: .semibold)).foregroundStyle(C.muted)
                    }
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .popover(isPresented: Binding(get: { deschis == id }, set: { if !$0 { deschis = nil } }), arrowEdge: .bottom) {
                VStack(alignment: .leading, spacing: 2) {
                    continut()
                    Divider().padding(.vertical, 6)
                    HStack {
                        Text("⌘-clic: doar acesta").font(F.inter(13)).foregroundStyle(C.muted)
                        Spacer()
                        Button("Gata") { deschis = nil }.keyboardShortcut(.defaultAction)
                    }
                }
                .padding(14).frame(minWidth: 260)
            }
            if activ {
                Button(action: sterge) { Image(systemName: "xmark").font(.system(size: 10, weight: .bold)).foregroundStyle(C.muted) }
                    .buttonStyle(.plain).help("Șterge filtrul \(t)")
            }
        }
        .padding(.horizontal, 12).frame(height: 32)
        .background(Capsule().fill(activ ? C.pro.opacity(0.08) : .white))
        .overlay(Capsule().strokeBorder(activ ? C.pro.opacity(0.3) : C.text.opacity(0.15)))
    }

    // MARK: Listele din meniuri

    private func optiune(_ t: String, activ: Bool, n: Int? = nil, @ViewBuilder semn: () -> some View = { EmptyView() }, _ fa: @escaping (Bool) -> Void) -> some View {
        Button { fa(NSEvent.modifierFlags.contains(.command)) } label: {
            HStack(spacing: 8) {
                Image(systemName: "checkmark").font(.system(size: 12, weight: .bold)).opacity(activ ? 1 : 0).foregroundStyle(C.pro)
                semn()
                Text(t).font(F.inter(16)).foregroundStyle(C.text)
                Spacer(minLength: 12)
                if let n { Text("\(n)").font(F.inter(15)).monospacedDigit().foregroundStyle(C.muted) }
            }
            .padding(.vertical, 4).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }

    private func comuta(_ kp: WritableKeyPath<Filtru, [String]>, _ v: String, doar: Bool) {
        if doar { nav.filtru[keyPath: kp] = [v]; return }
        if let i = nav.filtru[keyPath: kp].firstIndex(of: v) { nav.filtru[keyPath: kp].remove(at: i) }
        else { nav.filtru[keyPath: kp].append(v) }
    }

    private func lista(_ valori: [String], _ kp: WritableKeyPath<Filtru, [String]>, nume: @escaping (String) -> String) -> some View {
        ForEach(valori, id: \.self) { v in
            optiune(nume(v), activ: nav.filtru[keyPath: kp].contains(v)) { comuta(kp, v, doar: $0) }
        }
    }

    private var deschise: [Element] { elemente.filter { $0.stare != "gata" } }

    @ViewBuilder private var listaOameni: some View {
        let oameni = Dictionary(grouping: deschise.flatMap { $0.owneri }, by: { $0 }).mapValues(\.count)
            .sorted { $0.key == "alex" ? true : $1.key == "alex" ? false : $0.value != $1.value ? $0.value > $1.value : $0.key < $1.key }
        ScrollView {
            VStack(alignment: .leading, spacing: 2) {
                ForEach(oameni, id: \.key) { o in
                    optiune(numeOm(o.key), activ: nav.filtru.owner.contains(o.key), n: o.value, semn: { Avatar(owner: o.key, nume: numeOm(o.key), marime: 20) }) {
                        comuta(\.owner, o.key, doar: $0)
                    }
                }
            }
        }
        .frame(maxHeight: 420)
    }

    @ViewBuilder private var listaDepartamente: some View {
        let ids = (store.departamente?.departamente ?? []).map(\.id) + ["personal", "fara"]
        let n = Dictionary(grouping: deschise, by: \.departament).mapValues(\.count)
        ForEach(ids, id: \.self) { d in
            optiune(numeDep(d), activ: nav.filtru.departament.contains(d), n: n[d] ?? 0, semn: { Circle().fill(d == "personal" ? C.per : C.departament(d)).frame(width: 10, height: 10) }) {
                comuta(\.departament, d, doar: $0)
            }
        }
    }

    @ViewBuilder private var listaCand: some View {
        @Bindable var nav = nav
        ForEach(["azi", "maine", "saptamana", "saptamana-viitoare", "luna", "urma"], id: \.self) { p in
            optiune(numePerioada(p), activ: nav.filtru.perioada == p) { _ in
                nav.filtru.perioada = nav.filtru.perioada == p ? nil : p
                nav.filtru.de_la = nil; nav.filtru.pana_la = nil
            }
        }
        optiune("Interval…", activ: nav.filtru.perioada == "interval") { _ in
            nav.filtru.perioada = "interval"
            if nav.filtru.de_la == nil { nav.filtru.de_la = store.aziText }
            if nav.filtru.pana_la == nil { nav.filtru.pana_la = ZileAcum.plus(store.aziText, 7) }
        }
        if nav.filtru.perioada == "interval" {
            HStack {
                DatePicker("de la", selection: data(\.de_la), displayedComponents: .date).labelsHidden()
                Text("–")
                DatePicker("până la", selection: data(\.pana_la), displayedComponents: .date).labelsHidden()
            }
            .padding(.leading, 28).padding(.top, 4)
        }
    }

    private func data(_ kp: WritableKeyPath<Filtru, String?>) -> Binding<Date> {
        Binding(get: { nav.filtru[keyPath: kp].flatMap { Store.fmt.date(from: $0) } ?? Date() },
                set: { nav.filtru[keyPath: kp] = Store.fmt.string(from: $0) })
    }

    // MARK: Nume

    private func numeOm(_ slug: String) -> String {
        if slug == "de-clasificat" { return "De clasificat" }
        if let a = store.echipa.toti.first(where: { $0.id == slug }) { return a.nume }
        return slug.prefix(1).uppercased() + slug.dropFirst()
    }
    private func numeDep(_ id: String) -> String { store.numeDepartament(id) }
    private func numePerioada(_ p: String) -> String {
        switch p {
        case "azi": "azi"; case "maine": "mâine"; case "saptamana": "săptămâna asta"; case "saptamana-viitoare": "săptămâna viitoare"
        case "luna": "luna asta"; case "urma": "rămase din urmă"
        case "interval": "\(Zile.scurt(nav.filtru.de_la))–\(Zile.scurt(nav.filtru.pana_la))"
        default: p
        }
    }
    private func numeSursa(_ s: String) -> String { s == "wise" ? "Board WISE" : s == "health" ? "Board Health" : "Destinație" }
}

/// Rânduri care se rup când nu încap (bara de filtre, chip-urile ședinței).
struct FlowLayout: Layout {
    var spacing: CGFloat = 8
    var rand: CGFloat = 8

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let w = proposal.width ?? 1000
        var x: CGFloat = 0, y: CGFloat = 0, h: CGFloat = 0, maxX: CGFloat = 0
        for s in subviews {
            let d = s.sizeThatFits(.unspecified)
            if x > 0 && x + d.width > w { x = 0; y += h + rand; h = 0 }
            x += d.width + spacing; h = max(h, d.height); maxX = max(maxX, x - spacing)
        }
        return CGSize(width: proposal.width ?? maxX, height: y + h)
    }

    func placeSubviews(in b: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var x = b.minX, y = b.minY, h: CGFloat = 0
        var linie: [(LayoutSubview, CGSize, CGFloat)] = []
        func aseaza() {
            for (s, d, x0) in linie { s.place(at: CGPoint(x: x0, y: y + (h - d.height) / 2), proposal: ProposedViewSize(d)) }
            linie = []
        }
        for s in subviews {
            let d = s.sizeThatFits(.unspecified)
            if x > b.minX && x + d.width > b.maxX { aseaza(); x = b.minX; y += h + rand; h = 0 }
            linie.append((s, d, x)); x += d.width + spacing; h = max(h, d.height)
        }
        aseaza()
    }
}
