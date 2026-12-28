// Play Studio — English / Portuguese. The app is written in English; this layer swaps the text on screen (text nodes,
// title, aria-label, placeholder) for its Portuguese version when PT is on. Effect, style and preset names stay as
// they are (proper names). Anything not in the dictionary stays in English, so a missing entry never breaks a screen.
(function () {
  "use strict";
  const PT = {
    // navigation and top bar
    "Stage": "Palco", "Effects": "Efeitos", "Setup": "Ajustes", "Mapper": "Mapeador", "Offline": "Desconectado",
    "Not connected": "Desconectado", "MIDI access refused": "Acesso ao MIDI recusado", "The browser refused MIDI access with SysEx. Tap “Ask again” and choose Allow. If no question shows up: in MidiWeb, allow SysEx for this site, or delete and reinstall the app.": "O navegador recusou o acesso MIDI com SysEx. Toque em “Pedir de novo” e escolha Permitir. Se a pergunta não aparecer: no MidiWeb, libere o SysEx para este site, ou apague e instale o app de novo.", "Ask again": "Pedir de novo", "edited": "editado", "Save": "Salvar", "Saving…": "Salvando…", "Saved": "Salvo", "Search presets (name or number)": "Buscar preset (nome ou número)", "Search presets": "Buscar presets", "The pedal didn't send its preset list": "O pedal não mandou a lista de presets", "Export stopped": "Exportação interrompida", "Reading the pedal's presets…": "Lendo os presets do pedal…", "The pedal steps through them; the list appears when it's done.": "O pedal passa por eles; a lista aparece quando terminar.", "Export presets": "Exportar presets", "Favorites only": "Só favoritos", "Cancel": "Cancelar",
    "A file you can send (WhatsApp, e-mail, Files). Nothing changes on the pedal.": "Um arquivo pra mandar (WhatsApp, e-mail, Arquivos). Nada muda no pedal.",
    "No presets tagged ★ yet": "Nenhum preset marcado com ★ ainda", "Genre": "Gênero", "All presets": "Todos os presets", "★ Favorites": "★ Favoritos",
    "Which presets the pedal shows (its GENRE button)": "Quais presets o pedal mostra (botão GENRE dele)",
    "No Favorites genre: tag a preset with ★ first": "Sem o gênero Favoritos: marque um preset com ★ primeiro",
    "The pedal didn't change genre. Is it on its preset screen?": "O pedal não mudou o gênero. Ele está na tela de presets?",
    "Sections": "Seções", "Connection and MIDI monitor": "Conexão e monitor MIDI", "Previous preset": "Preset anterior",
    "All presets": "Todos os presets", "Next preset": "Próximo preset",
    "Save this preset on the pedal (presses STORE, then STORE again to confirm)": "Salvar este preset no pedal (aperta STORE e STORE de novo pra confirmar)",
    "Undo (Ctrl+Z)": "Desfazer (Ctrl+Z)", "Undo": "Desfazer", "Light / dark theme": "Tema claro / escuro", "Toggle theme": "Trocar tema",
    "Pedal": "Pedal", "Show this page on the pedal's screen too (presses BACK, VOCAL FX / GUITAR FX and ▶ for you)": "Mostrar esta página também na tela do pedal (aperta BACK, VOCAL FX / GUITAR FX e ▶ pra você)",
    "The pedal's screen now follows the app (effect pages and Mix).": "A tela do pedal agora acompanha o app (páginas de efeito e Mix).",
    "The pedal's screen no longer follows the app.": "A tela do pedal não acompanha mais o app.",
    "Unsaved edits: the pedal only opens the menu (an arrow could lose them). Save to mirror the exact page.": "Edições não salvas: o pedal só abre o menu (uma seta poderia perdê-las). Salve pra espelhar a página exata.",
    "The pedal didn't open its effect pages, so the arrow changed the preset; sent it back.": "O pedal não abriu as páginas de efeito, então a seta trocou o preset; mandei de volta.",
    "A copy of the pedal's screen, followed from the button presses": "Cópia da tela do pedal, acompanhada pelos botões apertados",
    "Page not known yet. Press ◀ or ▶ until the first or last page, or open an effect with the Pedal button on.": "Página ainda desconhecida. Aperte ◀ ou ▶ até a primeira ou a última página, ou abra um efeito com o botão Pedal ligado.",
    "Finding the page: going back to the first one…": "Achando a página: voltando pra primeira…",
    "The app doesn't follow the Setup pages.": "O app não acompanha as páginas do Setup.",
    "Not sure what the pedal shows now. Press BACK.": "Não sei o que o pedal mostra agora. Aperte BACK.",
    "Language": "Idioma", "Close": "Fechar", "Edit effect": "Editar efeito",
    // effects / stage
    "Vocal": "Voz", "Guitar": "Guitarra", "vocal": "voz", "guitar": "guitarra", "Vocal effects": "Efeitos de voz", "Guitar effects": "Efeitos de guitarra",
    "Footswitch": "Footswitch", "Parameters": "Parâmetros", "Advanced": "Avançado", "Always on": "Sempre ligado", "State": "Estado",
    "Previous style": "Estilo anterior", "Next style": "Próximo estilo", "Shelf EQ": "EQ shelf", "Parametric EQ": "EQ paramétrico",
    "Drag or scroll the knobs. Shift = fine. Double-click = default.": "Arraste ou role os knobs. Shift = ajuste fino. Duplo clique = padrão.",
    "Confirm these in the Mapper to edit them": "Confirme no Mapeador para poder editar",
    "HIT on / off": "HIT liga / desliga", "Each tap holds HIT for 1.3 s, like holding the footswitch": "Cada toque segura o HIT por 1,3 s, como segurar o footswitch",
    "MUTE FX BETWEEN SONGS": "SILENCIA OS EFEITOS ENTRE AS MÚSICAS", "Mute FX between songs": "Silencia os efeitos entre as músicas",
    "FX MUTED · TAP TO SING": "EFEITOS MUDOS · TOQUE PRA CANTAR", "TAP AGAIN": "TOQUE DE NOVO",
    "Tap the beat: sets the preset's TEMPO, which every tempo-synced effect follows": "Toque no ritmo: define o ANDAMENTO do preset, que todos os efeitos sincronizados seguem",
    "Play Electric · protected mode.": "Play Electric · modo protegido.",
    "Only parameters confirmed in the Mapper can be changed; everything else is read-only.": "Só os parâmetros confirmados no Mapeador podem ser alterados; o resto é só leitura.",
    "Open Mapper": "Abrir Mapeador",
    "Tap a preset to go to it.": "Toque num preset pra ir até ele.",
    "Read all presets once (about 2 s each) to see every preset here and switch instantly.": "Leia todos os presets uma vez pra ver todos aqui e trocar na hora.",
    "Pedal not identified · protected mode.": "Pedal não identificado · modo protegido.",
    "A Bluetooth adapter can hide which pedal it is. If it's a Play Acoustic, say so to edit everything.": "Um adaptador Bluetooth pode esconder qual é o pedal. Se for um Play Acoustic, confirme pra editar tudo.",
    "It's a Play Acoustic": "É um Play Acoustic",
    "Connected: Play Acoustic (you confirmed it)": "Conectado: Play Acoustic (confirmado por você)",
    "Remembered: this adapter is a Play Acoustic. Reconnecting…": "Anotado: este adaptador é um Play Acoustic. Reconectando…",
    "Dismiss": "Fechar",
    "EQ ≈ (approximate curve)": "EQ ≈ (curva aproximada)", "EQ curve": "Curva de EQ",
    // pedal view
    "The pedal's own buttons.": "Os botões do próprio pedal.",
    "Each one presses the real button over USB (hold = hold). Watch the pedal's screen.": "Cada um aperta o botão de verdade pela USB (segurar = segurar). Acompanhe a tela do pedal.", "In SETUP, stay away from the MIDI settings.": "No SETUP, não mexa nos ajustes de MIDI.",
    "Each one presses the real button over USB (hold = hold). Watch the pedal's screen. In SETUP, stay away from the MIDI settings.": "Cada um aperta o botão de verdade pela USB (segurar = segurar). Acompanhe a tela do pedal. No SETUP, não mexa nos ajustes de MIDI.",
    "knob": "knob", "Footswitches": "Footswitches", "hold = TALK": "segurar = TALK", "▼ + ▲ hold": "segurar ▼ + ▲",
    "Front left arrow": "Seta esquerda", "Front right arrow": "Seta direita", "Control knob: drag, scroll or use the arrow keys": "Knob: arraste, role ou use as setas",
    "Knob one step left": "Knob um passo para a esquerda", "Knob one step right": "Knob um passo para a direita",
    "Holds ▼ and ▲ together (enters Loop mode)": "Segura ▼ e ▲ juntos (entra no modo Loop)",
    "EXIT LOOP": "SAIR DO LOOP",
    "Edit something first: A/B compares your edit with the saved preset": "Edite algo antes: o A/B compara sua edição com o preset salvo",
    "Couldn't read the saved preset. Try again.": "Não consegui ler o preset salvo. Tente de novo.",
    "Your edit sounds the same as the saved preset": "Sua edição está igual ao preset salvo",
    "A · the saved preset": "A · o preset salvo", "B · your edit": "B · sua edição",
    "Playing A, the saved preset. Tap for B, your edit.": "Tocando A, o preset salvo. Toque pra ouvir B, sua edição.",
    "Playing B, your edit. Tap for A, the saved preset.": "Tocando B, sua edição. Toque pra ouvir A, o preset salvo.",
    "A/B compare": "Comparar A/B",
    "This effect has no level to drag": "Este efeito não tem nível pra arrastar",
    "Couldn't tell which preset this is. Change preset once on the pedal, then try again.": "Não consegui saber qual é este preset. Troque de preset uma vez no pedal e tente de novo.", "sends HIT": "envia HIT", "SENDS HIT": "ENVIA HIT", "▼ + ▲ HOLD": "SEGURA ▼ + ▲",
    "In Loop mode: HIT is EXIT. The app's preset arrows keep the loop playing and come back to the looper.": "Em modo Loop: HIT é o EXIT. As setas de preset do app mantêm o loop tocando e voltam para o looper.",
    // mix / setup
    "global · applies to every preset": "global · vale para todos os presets", "Setup groups": "Grupos de ajustes",
    // connect gate + drawer
    "Connect your pedal": "Conecte seu pedal", "Connect the Play Acoustic / Play Electric by USB.": "Ligue o Play Acoustic / Play Electric pela USB.",
    "Quit VoiceSupport": "Feche o VoiceSupport", "if it is open (it corrupts SysEx).": "se estiver aberto (ele corrompe o SysEx).",
    "Use": "Use", "Chrome or Edge": "Chrome ou Edge", "and allow MIDI with SysEx when asked.": "e permita MIDI com SysEx quando pedir.",
    "Leave the pedal on its preset screen.": "Deixe o pedal na tela de presets.", "Connect": "Conectar",
    "Try with a simulated Play Acoustic": "Testar com um Play Acoustic simulado", "… or Play Electric": "… ou Play Electric",
    "Asking for MIDI access…": "Pedindo acesso ao MIDI…", "This browser has no Web MIDI. Use Chrome or Edge, or the MidiWeb app on iPad / iPhone.": "Este navegador não tem Web MIDI. Use Chrome ou Edge, ou o app MidiWeb no iPad / iPhone.",
    "iPad / iPhone: open this page in the": "iPad / iPhone: abra esta página no app", "app, with SysEx turned on.": "com o SysEx ativado.",
    "Connection": "Conexão", "Output": "Saída", "Input": "Entrada", "Connect / retry": "Conectar / tentar de novo", "Re-read pedal": "Reler o pedal",
    "MIDI monitor": "Monitor MIDI", "Pause": "Pausar", "Resume": "Continuar", "Clear": "Limpar", "Copy": "Copiar", "Copied": "Copiado", "Couldn't copy": "Não deu pra copiar",
    "Status": "Status", "Pedal": "Pedal", "SysEx channel": "Canal SysEx", "Identity": "Identidade", "Round trip": "Ida e volta", "Mode": "Modo",
    "simulated pedal": "pedal simulado", "real pedal": "pedal real",
    "Pedal disconnected": "Pedal desconectado", "Choose the Play Acoustic's MIDI ports": "Escolha as portas MIDI do pedal",
    "No MIDI ports: connect the pedal by USB": "Nenhuma porta MIDI: ligue o pedal pela USB",
    "Looking for the pedal on every MIDI port…": "Procurando o pedal em todas as portas MIDI…", "No pedal answered on any MIDI port": "Nenhum pedal respondeu em nenhuma porta MIDI",
    "No MIDI ports found": "Nenhuma porta MIDI encontrada", "Choose the port myself": "Escolher a porta manualmente",
    "No Web MIDI in this browser (iPad: use a Web MIDI browser app)": "Este navegador não tem Web MIDI (iPad: use um app de navegador com Web MIDI)",
    "Connected, but the pedal didn't identify itself: protected mode": "Conectado, mas o pedal não se identificou: modo protegido",
    // edit with Claude
    "Edit with Claude": "Editar com o Claude", "Export all presets": "Exportar todos os presets", "Only favorites ★": "Só favoritos ★", "Favorite (presses the pedal's FAVORITE button)": "Favorito (aperta o botão FAVORITE do pedal)", "★ Added to favorites": "★ Adicionado aos favoritos", "Wait: the app is reading the presets": "Espere: o app está lendo os presets", "Removed from favorites": "Tirado dos favoritos", "The pedal didn't confirm the change: check FAV on its screen": "O pedal não confirmou a mudança: confira o FAV na tela dele", "Favorite": "Favorito",
    "No favorite presets found (tag them with FAVORITE, then read all presets again)": "Nenhum preset favorito encontrado (marque com FAVORITE e leia todos os presets de novo)", "Read all presets first": "Leia todos os presets primeiro","Copy this preset, paste it in Claude and say what you want.": "Copie este preset, cole no Claude e diga o que você quer.",
    "Copy Claude's whole answer and paste it below.": "Copie a resposta inteira do Claude e cole aqui embaixo.",
    "Check the list of changes, apply, listen. Save keeps them.": "Confira a lista de mudanças, aplique e ouça. O Salvar guarda no preset.",
    "Copy preset for Claude": "Copiar preset para o Claude", "Paste Claude's answer here": "Cole aqui a resposta do Claude", "Claude's answer": "Resposta do Claude",
    "Preset text": "Texto do preset", "Review changes": "Conferir mudanças", "Apply to the pedal": "Aplicar no pedal", "Ignored": "Ignorado",
    "Copied. Paste it in Claude and say what you want.": "Copiado. Cole no Claude e diga o que você quer.",
    "Select all the text below and copy it.": "Selecione todo o texto abaixo e copie.",
    "No changes found in that text. Paste Claude's whole answer (with the json block).": "Não achei mudanças nesse texto. Cole a resposta inteira do Claude (com o bloco json).",
    "Nothing to change: the pedal already has these values.": "Nada pra mudar: o pedal já está com esses valores.",
    // presets
    "Presets": "Presets", "Connected: reading all presets for the list…": "Conectado: lendo todos os presets pra montar a lista…", "Read all presets": "Ler todos os presets", "Stop": "Parar", "Couldn't read the preset number": "Não deu pra ler o número do preset",
    "Reading all presets changes presets on the pedal, so unsaved edits on this preset will be lost. Continue?": "Ler todos os presets troca o preset do pedal, então as edições não salvas deste preset vão se perder. Continuar?",
    "Read all presets needs the preset number, which isn't verified on the Play Electric yet.": "Ler todos os presets precisa do número do preset, que ainda não foi verificado no Play Electric.",
    "The pedal didn't change preset. Is it on its preset screen?": "O pedal não trocou de preset. Ele está na tela de presets?",
    "Saved on the pedal (STORE, STORE). Check the pedal's screen.": "Salvo no pedal (STORE, STORE). Confira a tela do pedal.",
    "Saved: pressed STORE twice (experimental on the Play Electric). Check the pedal's screen.": "Salvo: apertei STORE duas vezes (experimental no Play Electric). Confira a tela do pedal.",
    // toasts / errors
    "Not connected to the pedal": "Pedal não conectado", "Not mapped yet: confirm it in the Mapper first": "Ainda sem mapa: confirme no Mapeador primeiro",
    "This parameter is protected": "Este parâmetro é protegido", "Nothing to undo": "Nada pra desfazer",
    "Sent a HIT footswitch press (experimental on the Play Electric)": "Enviei um toque no footswitch HIT (experimental no Play Electric)",
    "TALK: holds HIT for 1.3 s (experimental on the Play Electric)": "TALK: segura o HIT por 1,3 s (experimental no Play Electric)",
    "⚠ USB control will stop working after the pedal is switched off.": "⚠ O controle pela USB vai parar de funcionar quando o pedal for desligado.",
    "Fix it on the pedal (SETUP › MIDI) before turning it off.": "Corrija no pedal (SETUP › MIDI) antes de desligar.",
    "The Electric has no MIDI page: a factory reset (hold both arrows while powering up) restores it.": "O Electric não tem página de MIDI: o reset de fábrica (segurar as duas setas ao ligar) corrige.",
    "MIDI locked": "MIDI travado", "MIDI locked:": "MIDI travado:",
    "MIDI CTRL, FILTER, SYSEXID and the channels are left out on purpose.": "MIDI CTRL, FILTER, SYSEXID e os canais ficam de fora de propósito.", "MIDI locked:": "MIDI travado:", "MIDI locked": "MIDI travado",
    "MIDI CTRL, FILTER, SYSEXID and the channels are left out on purpose: changing them can lock out USB control.": "MIDI CTRL, FILTER, SYSEXID e os canais ficam de fora de propósito: mudar isso pode travar o controle pela USB.",
    "Simulated: GUITAR REVERB LEVEL +3 on the pedal": "Simulado: GUITAR REVERB LEVEL +3 no pedal",
    // mapper
    "Finds which parameter ID is which.": "Descobre qual ID é cada parâmetro.",
    "Reading never changes anything on the pedal.": "Ler nunca muda nada no pedal.", "While mapping, don't touch the pedal's MIDI settings.": "Enquanto mapeia, não mexa nos ajustes de MIDI do pedal.",
    "Reading never changes anything on the pedal. While mapping, don't touch the pedal's MIDI settings.": "Ler nunca muda nada no pedal. Enquanto mapeia, não mexa nos ajustes de MIDI do pedal.",
    "Read everything": "Ler tudo", "Reads all 948 parameter IDs once (read-only).": "Lê os 948 IDs de parâmetro uma vez (só leitura).",
    "Read all": "Ler tudo", "Read all again": "Ler tudo de novo", "Change ONE thing on the pedal": "Mude UMA coisa no pedal",
    "Turn a knob or switch an effect on the pedal itself. The app re-reads and lists what changed.": "Gire um knob ou ligue um efeito no próprio pedal. O app relê e lista o que mudou.",
    "Check now": "Verificar agora", "Simulate a knob turn": "Simular um giro de knob", "Say what it was": "Diga o que foi",
    "Pick the matching control and confirm. Confirmed parameters become editable.": "Escolha o controle certo e confirme. Os confirmados ficam editáveis.",
    "Changes found": "Mudanças encontradas", "Confirmed": "Confirmados", "Export map": "Exportar mapa", "Import map": "Importar mapa",
    "The pedal isn't answering reads. Check the connection and that VoiceSupport is closed.": "O pedal não está respondendo às leituras. Confira a conexão e se o VoiceSupport está fechado.",
    "Reading stopped": "Leitura parada", "Checking for changes…": "Procurando mudanças…", "No new changes found": "Nenhuma mudança nova",
    "Same ID on the Play Acoustic": "Mesmo ID no Play Acoustic", "What did you change?": "O que você mudou?", "Confirm": "Confirmar",
    "Remove from this list": "Tirar desta lista", "Remove": "Remover", "Choose what you changed first": "Escolha primeiro o que você mudou",
    "Choose…": "Escolha…", "Something else… (name it)": "Outra coisa… (dê um nome)", "Ignore: changes by itself": "Ignorar: muda sozinho",
    "No confirmed parameters yet.": "Nenhum parâmetro confirmado ainda.", "this is…": "isto é…",
    // section and group titles
    "INPUT": "ENTRADA", "OUTPUT": "SAÍDA", "SYSTEM": "SISTEMA", "GUITAR ANTI-FEEDBACK": "ANTI-MICROFONIA DA GUITARRA", "MIC CONTROL": "CONTROLE DO MIC",
    "PRODUCT INFO": "INFORMAÇÕES",
    // parameter labels (effect names such as HARMONY, DELAY, REVERB, uMOD, AMP stay)
    "CONTROL": "CONTROLE", "STYLE": "ESTILO", "LEVEL": "NÍVEL", "KEY": "TOM", "DELAY STYLE": "ESTILO DO DELAY", "REVERB STYLE": "ESTILO DO REVERB",
    "uMOD STYLE": "ESTILO DO uMOD", "DECAY": "DURAÇÃO", "SHIFT": "TRANSPOSIÇÃO", "GENDER": "GÊNERO", "FILTER": "FILTRO", "SPEED": "VELOCIDADE",
    "SCALE": "ESCALA", "HUMANIZE": "HUMANIZAR", "TEMPO": "ANDAMENTO", "ROUTING": "ROTEAMENTO", "GAIN": "GANHO", "GATE THRESHOLD": "LIMIAR DO GATE",
    "REVERB LEVEL": "NÍVEL DO REVERB", "REVERB DECAY": "DURAÇÃO DO REVERB", "DELAY LEVEL": "NÍVEL DO DELAY", "UMOD LEVEL": "NÍVEL DO uMOD",
    "AMOUNT": "QUANTIDADE", "LOW GAIN": "GANHO GRAVE", "HI GAIN": "GANHO AGUDO", "LOW FREQ": "FREQ. GRAVE", "HI FREQ": "FREQ. AGUDA",
    "PARA 1 FREQ": "FREQ. PARAM. 1", "PARA 2 FREQ": "FREQ. PARAM. 2", "PARA 1 WIDTH": "LARGURA PARAM. 1", "PARA 2 WIDTH": "LARGURA PARAM. 2",
    "PARA 1 GAIN": "GANHO PARAM. 1", "PARA 2 GAIN": "GANHO PARAM. 2", "THRESHOLD": "LIMIAR", "RATIO": "TAXA", "ATTACK": "ATAQUE", "RELEASE": "LIBERAÇÃO",
    "MAKEUP GAIN": "GANHO DE COMPENSAÇÃO", "MAKEUP": "COMPENSAÇÃO", "AMBIENCE": "AMBIÊNCIA", "REVERB PRE DLY": "PRÉ-DELAY DO REVERB", "DEPTH": "PROFUNDIDADE",
    "GUITAR LEVEL": "NÍVEL DA GUITARRA", "HEADPHONE LEVEL": "NÍVEL DO FONE", "LOOP LEVEL": "NÍVEL DO LOOP", "OUT LEVEL": "NÍVEL DE SAÍDA",
    "USB IN LEVEL": "NÍVEL DE ENTRADA USB", "USB OUT LEVEL": "NÍVEL DE SAÍDA USB", "USB LEVEL": "NÍVEL USB",
    "TONE STYLE": "ESTILO DE TIMBRE", "GUITAR": "GUITARRA", "PITCH CORRECTION": "CORREÇÃO DE AFINAÇÃO", "HEADPHONE LIM": "LIMITE DO FONE",
    "VOCAL CANCEL": "CANCELAR VOZ", "LEAD MUTE": "MUDO DA VOZ PRINCIPAL", "LCD CONTRAST": "CONTRASTE DO LCD", "TUNE REFERENCE": "REFERÊNCIA DE AFINAÇÃO",
    "UP/DN FUNCTION": "FUNÇÃO ▲/▼", "AUX TO MAIN OUT": "AUX NA SAÍDA PRINCIPAL", "LEAD DELAY": "ATRASO DA VOZ", "AUX IN TYPE": "TIPO DA ENTRADA AUX",
    "GLOBAL KEY": "TOM GLOBAL", "GUITAR GATE": "GATE DA GUITARRA", "GLOBAL TEMPO": "ANDAMENTO GLOBAL", "MIC BOOST": "GANHO DO MIC",
    "ROOMSENSE LOCUT": "CORTE DE GRAVES DO ROOMSENSE", "BODYREZ EDITING": "EDIÇÃO DO BODYREZ", "PHASE INVERT": "INVERTER FASE", "NOTCH GAIN": "GANHO DO NOTCH",
    "LOW CUT": "CORTE DE GRAVES", "NOTCH FREQ": "FREQ. DO NOTCH", "GLOBAL GUITAR FX": "EFEITOS DE GUITARRA GLOBAIS", "GUITAR BOOST AMT": "QTD. DE BOOST DA GUITARRA",
    "SWITCH-6 MODE": "MODO DO SWITCH-6", "MP76 CONTROL": "CONTROLE DO MP76", "MP75 CONTROL": "CONTROLE DO MP75", "MP76 TOP": "MP76 CIMA",
    "MP76 BOTTOM": "MP76 BAIXO", "MP76 LEFT": "MP76 ESQUERDA", "MP76 RIGHT": "MP76 DIREITA", "UNDO": "DESFAZER", "LOOP FEEDBACK": "FEEDBACK DO LOOP",
    // generic option names (style names stay)
    "OFF": "DESL", "ON": "LIG", "DEFAULT": "PADRÃO", "CUSTOM": "PERSONALIZADO", "NONE": "NENHUM", "BASIC": "BÁSICO", "ADVANCED": "AVANÇADO",
    "VOCAL": "VOZ", "ALL": "TODOS", "STEREO": "ESTÉREO", "DUAL MONO": "MONO DUPLO", "LIVE": "AO VIVO", "TRACKS": "FAIXAS", "SET KEY": "DEFINIR TOM",
    "LEAD": "VOZ", "LEAD + GUITAR": "VOZ + GUITARRA", "LEAD + AUX": "VOZ + AUX", "VOCAL + GUITAR": "VOZ + GUITARRA", "GUITAR + AUX": "GUITARRA + AUX",
    "LOOP MODE": "MODO LOOP", "AMBIENT": "AMBIENTE", "AMBIENT/AUTO": "AMBIENTE/AUTO", "DYNAMIC MIC": "MIC DINÂMICO", "CONDENSER MIC": "MIC CONDENSADOR",
    "FLAT": "PLANO", "VOICE/GUITAR (DI)": "VOZ/GUITARRA (DI)",
    // Tank-G tab (pessoal.html only)
    "Tank-G connection": "Conexão do Tank-G", "Keeps the screen from turning off while you play": "Não deixa a tela apagar enquanto você toca", "Screen on": "Tela acesa",
    "Keep the screen on": "Manter a tela acesa", "Reload the page": "Recarregar a página", "Settings": "Ajustes", "Theme": "Tema", "Auto": "Auto", "Dark": "Escuro", "Light": "Claro",
    "So it doesn't go dark while you play": "Pra ela não apagar enquanto você toca", "Disconnect the Tank-G": "Desconectar o Tank-G",
    "A stage controller: presets, scenes, blocks on/off, tap tempo and tuner. It doesn't edit parameters or save presets (use the UltraRig app for that). Free, independent project for UltraRig (alpha 13.1 to 15), not made or endorsed by M-VAVE or the UltraRig author.": "Um controle de palco: presets, cenas, blocos liga/desliga, tap tempo e afinador. Não edita parâmetros nem salva presets (use o app do UltraRig pra isso). Projeto gratuito e independente para o UltraRig (alpha 13.1 a 15), não é feito nem apoiado pela M-VAVE nem pelo autor do UltraRig.", "Stereo": "Estéreo", "Pairing needed.": "Falta parear.", "Pair": "Parear", "Pairing…": "Pareando…", "Connect by Bluetooth first": "Conecte por Bluetooth primeiro", "Paired: the Tank-G takes commands now": "Pareado: o Tank-G aceita comandos agora",
    "Accept “Pair” when this device asks. No request? Hold B+C on the pedal for 3 s (a “P” shows), then tap Pair.": "Aceite o “Emparelhar” quando o aparelho pedir. Não apareceu? Segure B+C no pedal por 3 s (aparece um “P”) e toque em Parear.", "Before the amp": "Antes do amp", "After the amp": "Depois do amp", "Empty on this preset": "Vazia neste preset", "Simulated": "Simulado",
    "Connect the Tank-G": "Conecte o Tank-G", "Choose USB or Bluetooth.": "Escolha USB ou Bluetooth.", "Connect by USB": "Conectar por USB", "Connect by Bluetooth": "Conectar por Bluetooth",
    "Computer or Android (Chrome), with a data cable. In the list, pick “Dispositivo Serial USB”.": "Computador ou Android (Chrome), com cabo de dados. Na lista, escolha “Dispositivo Serial USB”.",
    "iPhone and iPad (in the Bluefy app), Android or computer. The pedal's Bluetooth light must be on: if it isn't, hold B+C for 3 s.": "iPhone e iPad (no app Bluefy), Android ou computador. A luz de Bluetooth do pedal precisa estar acesa: se não estiver, segure B+C por 3 s.",
    "Close the UltraRig Editor and the UltraRig app first: the pedal talks to one program at a time.": "Feche antes o UltraRig Editor e o app UltraRig: o pedal fala com um programa por vez.",
    "This browser can't reach the Tank-G. On iPhone and iPad, open this page in the Bluefy app (free on the App Store). On a computer or Android, use Chrome.": "Este navegador não consegue falar com o Tank-G. No iPhone e no iPad, abra esta página no app Bluefy (grátis na App Store). No computador ou no Android, use o Chrome.",
    "Turn the Tank-G on, then press Connect by Bluetooth.": "Ligue o Tank-G e aperte Conectar por Bluetooth.",
    "No pedal chosen. Press Connect by Bluetooth and pick “UltraRig”. Not in the list? Hold B+C on the pedal for 3 s.": "Nenhum pedal escolhido. Aperte Conectar por Bluetooth e escolha “UltraRig”. Não aparece? Segure B+C no pedal por 3 s.",
    "No port chosen. Press Connect by USB and pick “Dispositivo Serial USB”.": "Nenhuma porta escolhida. Aperte Conectar por USB e escolha “Dispositivo Serial USB”.",
    "Connected, but the Tank-G didn't answer by Bluetooth.": "Conectou, mas o Tank-G não respondeu pelo Bluetooth.", "The Tank-G's Bluetooth link dropped": "A conexão Bluetooth com o Tank-G caiu",
    "The Tank-G wants pairing. Remove “UltraRig” from this device's Bluetooth list, hold B+C on the pedal for 3 s, then connect again.": "O Tank-G pede pareamento. Remova o “UltraRig” da lista de Bluetooth deste aparelho, segure B+C no pedal por 3 s e conecte de novo.",
    "Connect the Tank-G by USB": "Conecte o Tank-G pela USB", "Plug the pedal into this computer, then press Connect.": "Ligue o pedal neste computador e aperte Conectar.",
    "Use a data USB cable straight into the computer (no hub).": "Use um cabo USB de dados, direto no computador (sem hub).",
    "Close the UltraRig Editor and the UltraRig web page: only one program can talk to the pedal at a time.": "Feche o UltraRig Editor e a página web do UltraRig: só um programa por vez fala com o pedal.",
    "In the list, pick “Dispositivo Serial USB” (or “UltraRig”).": "Na lista, escolha “Dispositivo Serial USB” (ou “UltraRig”).",
    "Try with a simulated Tank-G": "Testar com um Tank-G simulado",
    "This browser can't open USB ports. Use Chrome or Edge on a computer. iPhone and iPad can't use USB from a web page.": "Este navegador não abre portas USB. Use o Chrome ou o Edge num computador. iPhone e iPad não usam USB a partir de uma página web.",
    "Previous Tank-G preset": "Preset anterior do Tank-G", "Next Tank-G preset": "Próximo preset do Tank-G", "Choose a Tank-G preset": "Escolher um preset do Tank-G", "Tank-G presets": "Presets do Tank-G",
    "Scenes": "Cenas", "Tap the beat: sets the Tank-G's tempo": "Toque no ritmo: define o andamento do Tank-G", "Tap tempo": "Tap tempo", "tap again": "toque de novo",
    "Turns the Tank-G's tuner on or off": "Liga ou desliga o afinador do Tank-G", "Tuner": "Afinador", "On": "Ligado", "Off": "Desligado", "active": "ativa", "empty": "vazia",
    "tap = press · hold = hold": "toque = aperta · segure = segura", "Last command": "Último comando", "Reply": "Resposta", "Time": "Tempo", "Log": "Log",
    "Disconnect": "Desconectar", "Log copied": "Log copiado",
    "Blocks": "Blocos", "Effect blocks": "Blocos de efeito", "No blocks on this preset": "Nenhum bloco neste preset",
    "While this tab is connected, the UltraRig Editor and the UltraRig app can't connect to the Tank-G (one connection at a time).": "Com esta aba conectada, o UltraRig Editor e o app UltraRig não conseguem conectar no Tank-G (uma conexão por vez).",
    "Simulated · connected": "Simulado · conectado", "USB · connected": "USB · conectado", "Connecting…": "Conectando…", "loading…": "carregando…", "no preset loaded": "nenhum preset carregado",
    "Tank-G connected": "Tank-G conectado", "Tank-G not connected": "Tank-G desconectado",
    "The Tank-G wants pairing: hold B+C for 3 s on the pedal, then connect again.": "O Tank-G pede pareamento: segure B+C por 3 s no pedal e conecte de novo.",
    "The Tank-G didn't say its tuner state": "O Tank-G não informou o estado do afinador", "This browser can't keep the screen on": "Este navegador não consegue manter a tela acesa",
    "The Tank-G was unplugged or stopped answering": "O Tank-G foi desligado ou parou de responder", "The Tank-G was unplugged": "O Tank-G foi desconectado",
    "No port chosen. Press Connect and pick “Dispositivo Serial USB”.": "Nenhuma porta escolhida. Aperte Conectar e escolha “Dispositivo Serial USB”.",
    "The port is busy: close the UltraRig Editor (and the UltraRig web page), then it reconnects by itself.": "A porta está ocupada: feche o UltraRig Editor (e a página web do UltraRig) que ele reconecta sozinho.",
    "The port opened but the Tank-G didn't answer. Is it the right port?": "A porta abriu, mas o Tank-G não respondeu. É a porta certa?",
    "Disconnected. Press Connect to talk to the Tank-G again.": "Desconectado. Aperte Conectar pra falar com o Tank-G de novo.",
  };
  const RX = [
    [/^Scene ([1-4])$/, "Cena $1"], [/^bank (\d)$/, "banco $1"], [/^(\d+) lines$/, "$1 linhas"], [/^Firmware: (.*)$/, "Firmware: $1"],
    [/^(\d+) Hz · mute$/, "$1 Hz · mudo"], [/^Footswitch ([A-D])$/, "Footswitch $1"], [/^(On|Off) · ([PQ]\d)$/, (m, o, s) => (o === "On" ? "Ligado" : "Desligado") + " · " + s],
    [/^Scene ([1-4]) is empty on this preset$/, "A cena $1 está vazia neste preset"], [/^Scene ([1-4]): (.*)$/, "Cena $1: $2"],
    [/^Preset (\S+): (.*)$/, "Preset $1: $2"], [/^Tuner: (.*)$/, "Afinador: $1"], [/^Couldn't open the port: (.*)$/, "Não deu pra abrir a porta: $1"], [/^Couldn't connect by Bluetooth: (.*)$/, "Não deu pra conectar por Bluetooth: $1"],
    [/^(\d+) not mapped$/, "$1 sem mapa"],
    [/^(.+): tap = on\/off · hold = on only while held · drag sideways = its main control$/, "$1: toque = liga/desliga · segure = só enquanto segura · arraste pro lado = ajuste principal"],
    [/^(.+): always on · drag sideways = (.+)$/, "$1: sempre ligado · arraste pro lado = $2"],
    [/^(.+) is always on\. Drag sideways to change (.+)\.$/, "$1 fica sempre ligado. Arraste pro lado pra mudar $2."],
    [/^Going to preset (.+)… \(now (.+)\)$/, "Indo para o preset $1… (agora $2)"],
    [/^Reading presets…(.*)$/, (m, rest) => "Lendo presets…" + rest.replace(/ left$/, " restantes")],
    [/^Reading (\S+) of (\S+)… (\d+) answered · ~(\d+) s left$/, "Lendo $1 de $2… $3 responderam · ~$4 s restantes"],
    [/^Read (\d+) parameters\. Now change one thing on the pedal\.$/, "Li $1 parâmetros. Agora mude uma coisa no pedal."],
    [/^Imported (\d+) parameters$/, "Importei $1 parâmetros"],
    [/^Couldn't import: (.*)$/, "Não deu pra importar: $1"],
    [/^Remove (\S+) from the map\?$/, "Remover $1 do mapa?"],
    [/^No Play Acoustic answered on (.+)$/, "Nenhum pedal respondeu em $1"],
    [/^Checking (.+)…$/, "Verificando $1…"],
    [/^MIDI ports found: (.+)$/, "Portas MIDI encontradas: $1"],
    [/^MIDI access refused: (.*)$/, "Acesso ao MIDI recusado: $1"],
    [/^Play Electric \(0x71\) · protected$/, "Play Electric (0x71) · protegido"],
    [/^Connected: Play Electric \(protected mode\)$/, "Conectado: Play Electric (modo protegido)"],
    [/^Connected: Play Acoustic$/, "Conectado: Play Acoustic"],
    [/^Stopped after (\d+) presets(.*)$/, "Parei depois de $1 presets$2"],
    [/^(\d+) presets(?: · (\d+) may be outdated)?(?: · read (.+))?$/, (m, n, s, d) => `${n} presets${s ? ` · ${s} podem estar desatualizados` : ""}${d ? ` · lidos em ${d}` : ""}`],
    [/^no presets read yet$/, "nenhum preset lido ainda"],
    [/^Read (\d+) presets in (\d+) s$/, "Li $1 presets em $2 s"],
    [/^(\d+) changes$/, "$1 mudanças"],
    [/^No preset matches “(.*)”\.$/, "Nenhum preset com “$1”."],
    [/^Going to preset (\d+)…$/, "Indo para o preset $1…"],
    [/^Reading values… (\d+) \/ (\d+)$/, "Lendo valores… $1 / $2"],
    [/^Reading the values of (\d+) presets first \(the pedal steps through them\)…$/, "Lendo os valores de $1 presets primeiro (o pedal passa por eles)…"],
    [/^Genre: (.+)$/, (m, g) => "Gênero: " + ({ "All presets": "Todos os presets", "★ Favorites": "★ Favoritos" }[g] || g)],
    [/^Changing genre to (.+)…$/, (m, g) => "Mudando o gênero pra " + ({ "All presets": "Todos os presets", "★ Favorites": "★ Favoritos" }[g] || g) + "…"],
    [/^Genre: (.+)\. Reading its presets…$/, (m, g) => "Gênero: " + ({ "All presets": "Todos os presets", "★ Favorites": "★ Favoritos" }[g] || g) + ". Lendo os presets dele…"],
    [/^Exported (\d+) presets$/, "Exportei $1 presets"],
    [/^Exported (\d+) presets \(file saved, also copied\)$/, "Exportei $1 presets (arquivo salvo e também copiado)"],
    [/^Exported (\d+) presets \(file saved\)$/, "Exportei $1 presets (arquivo salvo)"],
    [/^Applied (\d+) changes\. Listen, then press Save to keep them \(Undo goes back\)\.$/, "Apliquei $1 mudanças. Ouça e aperte Salvar pra guardar (Desfazer volta)."],
    [/^Preset from a (Play \w+) \("(.*)"\): only the vocal effects are brought over\.$/, 'Preset de um $1 ("$2"): só os efeitos de voz são trazidos.'],
    [/^Applied (\d+) changes: press Save to keep them$/, "Apliquei $1 mudanças: aperte Salvar pra guardar"],
    [/^That text was made for "(.*)"; the pedal is now on "(.*)"\.$/, 'Esse texto foi feito pro preset "$1"; o pedal agora está no "$2".'],
    [/^(.+): not an effect this pedal has \(or it isn't editable\)$/, "$1: efeito que este pedal não tem (ou não é editável)"],
    [/^(.+): unknown parameter$/, "$1: parâmetro desconhecido"],
    [/^(.+): "(.*)" isn't an option$/, '$1: "$2" não é uma opção'],
    [/^(.+): (.+) is outside (.+)…(.+)$/, "$1: $2 está fora de $3…$4"],
  ];
  // Spanish: only the Tank-G screens (anything else stays in English)
  const ES = {"Settings":"Ajustes", "Language":"Idioma", "Theme":"Tema", "Auto":"Auto", "Dark":"Oscuro", "Light":"Claro", "Close":"Cerrar", "Keep the screen on":"Mantener la pantalla encendida", "So it doesn't go dark while you play":"Para que no se apague mientras tocas", "Disconnect the Tank-G":"Desconectar el Tank-G", "Reload the page":"Recargar la página", "Before the amp":"Antes del amp", "After the amp":"Después del amp", "Stereo":"Estéreo", "Scenes":"Escenas", "Empty on this preset":"Vacía en este preset", "Simulated":"Simulado", "Tuner":"Afinador", "Tap the beat: sets the Tank-G's tempo":"Toca el ritmo: fija el tempo del Tank-G", "Turns the Tank-G's tuner on or off":"Enciende o apaga el afinador del Tank-G", "Effect blocks":"Bloques de efecto", "No blocks on this preset":"No hay bloques en este preset", "Previous Tank-G preset":"Preset anterior del Tank-G", "Next Tank-G preset":"Siguiente preset del Tank-G", "Choose a Tank-G preset":"Elegir un preset del Tank-G", "Tank-G presets":"Presets del Tank-G", "loading…":"cargando…", "no preset loaded":"ningún preset cargado", "Connecting…":"Conectando…", "Connect the Tank-G":"Conecta el Tank-G", "Choose USB or Bluetooth.":"Elige USB o Bluetooth.", "Connect by USB":"Conectar por USB", "Connect by Bluetooth":"Conectar por Bluetooth", "Computer or Android (Chrome), with a data cable. In the list, pick “Dispositivo Serial USB”.":"Computadora o Android (Chrome), con cable de datos. En la lista, elige “Dispositivo Serial USB” (o “USB Serial Device”).", "iPhone and iPad (in the Bluefy app), Android or computer. The pedal's Bluetooth light must be on: if it isn't, hold B+C for 3 s.":"iPhone y iPad (en la app Bluefy), Android o computadora. La luz de Bluetooth del pedal debe estar encendida: si no, mantén B+C 3 s.", "Close the UltraRig Editor and the UltraRig app first: the pedal talks to one program at a time.":"Cierra antes el UltraRig Editor y la app UltraRig: el pedal habla con un programa a la vez.", "This browser can't reach the Tank-G. On iPhone and iPad, open this page in the Bluefy app (free on the App Store). On a computer or Android, use Chrome.":"Este navegador no puede comunicarse con el Tank-G. En iPhone y iPad, abre esta página en la app Bluefy (gratis en la App Store). En computadora o Android, usa Chrome.", "Try with a simulated Tank-G":"Probar con un Tank-G simulado", "A stage controller: presets, scenes, blocks on/off, tap tempo and tuner. It doesn't edit parameters or save presets (use the UltraRig app for that). Free, independent project for UltraRig (alpha 13.1 to 15), not made or endorsed by M-VAVE or the UltraRig author.":"Un control para el escenario: presets, escenas, bloques on/off, tap tempo y afinador. No edita parámetros ni guarda presets (usa la app de UltraRig para eso). Proyecto gratuito e independiente para UltraRig (alpha 13.1 a 15), no hecho ni avalado por M-VAVE ni por el autor de UltraRig.", "Turn the Tank-G on, then press Connect by Bluetooth.":"Enciende el Tank-G y pulsa Conectar por Bluetooth.", "No pedal chosen. Press Connect by Bluetooth and pick “UltraRig”. Not in the list? Hold B+C on the pedal for 3 s.":"No elegiste ningún pedal. Pulsa Conectar por Bluetooth y elige “UltraRig”. ¿No aparece? Mantén B+C en el pedal 3 s.", "No port chosen. Press Connect by USB and pick “Dispositivo Serial USB”.":"No elegiste ningún puerto. Pulsa Conectar por USB y elige el puerto serie USB.", "Connected, but the Tank-G didn't answer by Bluetooth.":"Conectado, pero el Tank-G no respondió por Bluetooth.", "The Tank-G's Bluetooth link dropped":"Se cayó la conexión Bluetooth con el Tank-G", "The Tank-G was unplugged or stopped answering":"El Tank-G se desconectó o dejó de responder", "The Tank-G was unplugged":"El Tank-G se desconectó", "The port is busy: close the UltraRig Editor (and the UltraRig web page), then it reconnects by itself.":"El puerto está ocupado: cierra el UltraRig Editor (y la página web de UltraRig) y se reconecta solo.", "The port opened but the Tank-G didn't answer. Is it the right port?":"El puerto se abrió, pero el Tank-G no respondió. ¿Es el puerto correcto?", "Disconnected. Press Connect to talk to the Tank-G again.":"Desconectado. Pulsa Conectar para hablar de nuevo con el Tank-G.", "Tank-G connected":"Tank-G conectado", "Tank-G not connected":"Tank-G no conectado", "The Tank-G didn't say its tuner state":"El Tank-G no informó el estado del afinador", "This browser can't keep the screen on":"Este navegador no puede mantener la pantalla encendida", "Pairing needed.":"Falta emparejar.", "Pair":"Emparejar", "Pairing…":"Emparejando…", "Connect by Bluetooth first":"Conecta por Bluetooth primero", "Paired: the Tank-G takes commands now":"Emparejado: el Tank-G ya acepta comandos", "Accept “Pair” when this device asks. No request? Hold B+C on the pedal for 3 s (a “P” shows), then tap Pair.":"Acepta “Emparejar” cuando el dispositivo lo pida. ¿No aparece? Mantén B+C en el pedal 3 s (aparece una “P”) y toca Emparejar."};
  const RX_ES = [
    [/^Scene ([1-4])$/, "Escena $1"],
    [/^bank (\d)$/, "banco $1"],
    [/^Scene ([1-4]) is empty on this preset$/, "La escena $1 está vacía en este preset"],
    [/^Scene ([1-4]): (.*)$/, "Escena $1: $2"],
    [/^Preset (\S+): (.*)$/, "Preset $1: $2"],
    [/^Tuner: (.*)$/, "Afinador: $1"],
    [/^Couldn't open the port: (.*)$/, "No se pudo abrir el puerto: $1"],
    [/^Couldn't connect by Bluetooth: (.*)$/, "No se pudo conectar por Bluetooth: $1"],
  ];
  const KEEP_ONLY = new Set(["Not connected", "Offline"]);   // inside translate="no" (preset names, MIDI log) only these status texts change

  let lang = "en";
  try { const s = localStorage.getItem("ps-lang"); if (s === "pt" || s === "en" || s === "es") lang = s; } catch {}

  function tr(s) {
    if (lang === "en" || !s) return s;
    const k = s.trim(); if (!k) return s;
    const D = lang === "es" ? ES : PT, R = lang === "es" ? RX_ES : RX;
    let out = D[k];
    if (out == null) for (const [re, f] of R) if (re.test(k)) { out = k.replace(re, f); break; }
    return out == null ? s : s.replace(k, out);
  }
  const ORIG = new WeakMap(), LAST = new WeakMap(), AORIG = new WeakMap();
  const noTr = n => { const el = n.nodeType === 1 ? n : n.parentElement; return !!(el && el.closest('[translate="no"], script, style, textarea')); };
  function doText(n) {
    const cur = n.data, src = LAST.get(n) === cur ? ORIG.get(n) : cur;
    const out = noTr(n) && !KEEP_ONLY.has(src.trim()) ? src : tr(src);
    ORIG.set(n, src); LAST.set(n, out); if (out !== cur) n.data = out;
  }
  const ATTRS = ["title", "aria-label", "placeholder"];
  function doAttrs(el) {
    if (noTr(el)) return;
    let m = AORIG.get(el); if (!m) AORIG.set(el, m = {});
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a), rec = m[a], src = rec && rec.out === cur ? rec.src : cur, out = tr(src);
      m[a] = { src, out }; if (out !== cur) el.setAttribute(a, out);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doAttrs(root);
    const it = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = it.nextNode(); n; n = it.nextNode()) n.nodeType === 3 ? doText(n) : doAttrs(n);
  }
  let busy = false;
  const mo = new MutationObserver(list => {
    if (busy) return; busy = true;
    try {
      for (const r of list) {
        if (r.type === "characterData") doText(r.target);
        else if (r.type === "attributes") doAttrs(r.target);
        else for (const n of r.addedNodes) walk(n);
      }
    } finally { busy = false; }
  });
  function paintToggle() {
    for (const b of document.querySelectorAll("[data-lang]")) b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    document.documentElement.lang = lang === "pt" ? "pt-BR" : lang === "es" ? "es" : "en";
  }
  function set(l) {
    lang = l === "pt" || l === "es" ? l : "en";
    try { localStorage.setItem("ps-lang", lang); } catch {}
    walk(document.body); paintToggle();
  }
  function start() {
    walk(document.body); paintToggle();
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    document.addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (b) set(b.dataset.lang); });
  }
  window.PSI18N = { t: tr, set, get lang() { return lang; } };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
