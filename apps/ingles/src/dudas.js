/* Buscador: pregunta | respuesta directa | lección | palabras extra */
const DUDAS=`
¿Cuándo uso do y cuándo does?|Do con I, you, we, they. Does con he, she, it. Después va siempre el verbo base: Does she work?|dodoes|do does diferencia
¿Por qué se dice «does she work» y no «works»?|La s solo aparece una vez. Ya está en does, así que el verbo queda en su forma base.|dodoes|s does works
¿Cuándo uso did?|Para negar y preguntar en pasado simple, con cualquier verbo y persona: Did you go? I did not go. No se usa con to be.|did|did didnt pasado
¿Cuándo uso don't y cuándo doesn't?|Don’t con I, you, we, they. Doesn’t con he, she, it.|dodoes|dont doesnt negar
¿Cuándo lleva s el verbo?|En presente simple y afirmativa, con he, she, it: she works, he goes, it studies.|presente|s tercera persona es ies
¿Cuándo uso am, is o are?|I am; he, she, it is; you, we, they are.|tobe|am is are ser estar
¿Cuándo uso was y cuándo were?|I, he, she, it was. You, we, they were.|waswere|was were era estaba
¿Cómo digo «hay»?|There is para uno o lo que no se cuenta; there are para varios. Nunca have.|thereis|hay existe haber
¿Cómo digo mi edad?|Con to be: I am 30 years old. No se dice «I have 30 years».|tobe|edad anos tengo
¿Cuándo uso a y cuándo an?|A antes de sonido de consonante; an antes de sonido de vocal: a car, an apple, an hour.|articulos|a an articulo
¿Cuándo uso the?|Cuando ambos sabemos de cuál se habla. En general no se usa: I like coffee.|articulos|the el la
¿Cuándo uso in, on, at?|In: mes, año, ciudad, interior. On: día, fecha, superficie. At: hora y punto exacto.|inonat|in on at en preposicion
¿Se dice at home o in home?|At home. Son expresiones fijas: at home, at work, at night.|inonat|casa at home
¿Cuándo uso this, that, these, those?|Cerca: this (uno), these (varios). Lejos: that (uno), those (varios).|demostrativos|este ese
¿Cuál es la diferencia entre its e it's?|Its es «su» (de una cosa). It’s es «it is» o «it has».|posesivos|its it's
¿Cuándo uso his y cuándo her?|Se mira al dueño: his si es de él, her si es de ella. No importa qué cosa sea.|posesivos|su de el de ella
¿Cómo digo «el carro de Ana»?|Ana’s car: primero la persona con ’s, después la cosa.|posesivos|de apostrofo dueno
¿Cuándo uso have y cuándo has?|Has con he, she, it en afirmativa. Have con los demás, y siempre después de do, does y did.|have|have has tener
¿Can lleva to?|No. Can, should, must y will van con el verbo base solo: I can go.|can|can to
¿Cuál es la diferencia entre I work y I am working?|I work: rutina o hecho. I am working: está pasando ahora.|continuo|presente simple continuo ing
¿Qué verbos no llevan ing?|Los de estado no suelen llevarlo: want, need, like, know y have cuando es tener.|continuo|ing estado want need know
¿Cuál es la diferencia entre will y going to?|Will: lo decido ahora, prometo o predigo. Going to: ya lo tenía planeado o se ve venir.|goingto|will going to futuro
¿Cómo hablo del futuro?|Planes: I am going to work. Decisiones, promesas y predicciones: I will work.|will|futuro
¿Cómo digo «estaba haciendo»?|Was o were más verbo con ing: I was working.|pasadocont|estaba pasado continuo
¿Cuándo uso when y cuándo while?|When con la acción corta en pasado simple; while con la acción larga en continuo.|pasadocont|when while mientras cuando
¿Cuándo uso more y cuándo -er?|Er con adjetivos cortos (older). More con largos (more important).|comparativos|mas more er
¿Es than o that al comparar?|Than: bigger than. That significa «ese» o «que» para unir ideas.|comparativos|than that
¿Cuándo uso much y cuándo many?|Many con lo que se cuenta (many books). Much con lo que no se cuenta (much money).|cantidad|much many mucho muchos
¿Cuándo uso some y cuándo any?|Some en afirmativa y al ofrecer. Any en negativa y pregunta.|cantidad|some any algo
¿Cuándo uso he y cuándo him?|He hace la acción (sujeto). Him la recibe: va después del verbo o de una preposición.|objeto|he him she her objeto lo
¿Cómo digo «la veo» o «lo veo»?|El pronombre va después del verbo: I see her, I see him, I see it.|objeto|lo la le me
¿Cuál es la diferencia entre must y have to?|Ambos son obligación; have to es lo más común. En negativa cambian: must not es prohibido, do not have to es «no es necesario».|modales|must have to deber tener que
¿Cómo doy un consejo?|Con should más verbo base: You should sleep. También: If I were you, I would sleep.|modales|consejo should deberia
¿Cómo doy una orden?|Con el verbo base al inicio: Open the door. Negativa: Do not open the door.|imperativo|orden imperativo
¿Cuándo uso presente perfecto y cuándo pasado simple?|Si dice cuándo (yesterday, in 2020), pasado simple. Si no dice cuándo, presente perfecto.|perfvspas|have seen saw he visto
¿Qué es el participio?|La tercera forma del verbo: go, went, gone. Se usa con have y en la voz pasiva. En los regulares es igual al pasado.|perfecto|participio tercera forma
¿Cuándo uso for y cuándo since?|For con una cantidad de tiempo (two years). Since con el momento de inicio (2020).|forsince|for since desde durante
¿Cómo digo «vivo aquí desde 2020»?|I have lived here since 2020: presente perfecto, porque sigue siendo cierto.|forsince|desde hace vivo trabajo
¿Se puede poner will después de if?|No en estas condicionales. If lleva presente: If it is cold, I will stay.|cond1|if will condicional
¿Cómo digo «si tuviera… compraría»?|If + pasado, would + verbo base: If I had money, I would buy a house.|cond2|si tuviera would condicional imaginario
¿Es If I was o If I were?|Se recomienda were para todas las personas: If I were you. Was se oye en el habla informal.|cond2|if i were was fuera
¿Cómo digo «se habla inglés» o «fue hecho»?|Con la pasiva: to be + participio. English is spoken here. It was made in 2020.|pasiva|se fue pasiva
¿Cuándo uso who, which o that?|Who para personas, which para cosas, that para ambas.|relativos|que quien who which that
¿Cuándo uso to y cuándo ing?|To después de want, need, decide. Ing después de enjoy, finish y de toda preposición.|gerinf|to ing gerundio infinitivo
¿Cómo digo «para» seguido de un verbo?|Con to: I work to live. For va con sustantivo o con ing.|gerinf|para to for
¿Cómo digo «solía» o «antes hacía»?|Used to + verbo base: I used to live here.|usedto|solia antes used to
¿Cuál es la diferencia entre because y because of?|Because lleva sujeto y verbo: because it is cold. Because of lleva un sustantivo: because of the cold.|conectores|because of porque
¿Puedo omitir el sujeto como en español?|No. En inglés siempre se dice: It is important. La excepción es el imperativo.|orden|sujeto omitir it
¿Cuál es el orden de las palabras?|Sujeto + verbo + complemento, y el tiempo al final: I drink coffee every day.|orden|orden palabras oracion estructura
¿Dónde va el adjetivo?|Antes del sustantivo y sin plural: two new cars.|plurales|adjetivo orden news
¿Cómo hago una pregunta?|Ayudante + sujeto + verbo base: Do you work? Con to be: Is she here? Con palabra: Where do you live?|wh|pregunta preguntar ayudante
`.trim().split('\n').map(z=>{const p=z.split('|');return{q:p[0],r:p[1],l:p[2],k:p[3]}});

/* Línea de tiempo: m = marcas en % (50 = ahora). p punto, b barra, r repetición, g guion de plan, x corte */
const TIEMPOS=[
{id:'presente',t:'Presente simple',m:[['r',8,92,8]],f:'I work',e:'I work here every day.',s:'Trabajo aquí todos los días.',u:'Se repite o siempre es cierto.'},
{id:'continuo',t:'Presente continuo',m:[['b',42,58]],f:'I am working',e:'I am working now.',s:'Estoy trabajando ahora.',u:'Está pasando en este momento.'},
{id:'pasadoreg',t:'Pasado simple',m:[['p',24]],f:'I worked',e:'I worked yesterday.',s:'Trabajé ayer.',u:'Terminó, y se sabe cuándo.'},
{id:'pasadocont',t:'Pasado continuo',m:[['b',12,36],['p',24]],f:'I was working',e:'I was working when Ana called.',s:'Estaba trabajando cuando Ana llamó.',u:'Estaba en curso cuando pasó otra cosa.'},
{id:'usedto',t:'Used to',m:[['r',6,32,5],['x',38]],f:'I used to work',e:'I used to work here.',s:'Antes trabajaba aquí.',u:'Se repetía antes y ya no.'},
{id:'perfecto',t:'Presente perfecto',m:[['b',20,50],['p',50]],f:'I have worked',e:'I have worked here for two years.',s:'Trabajo aquí desde hace dos años.',u:'Empezó o pasó antes y se conecta con ahora.'},
{id:'will',t:'Futuro con will',m:[['p',78]],f:'I will work',e:'I will work tomorrow.',s:'Trabajaré mañana.',u:'Decisión del momento, promesa o predicción.'},
{id:'goingto',t:'Futuro con going to',m:[['g',36,78],['p',78]],f:'I am going to work',e:'I am going to work tomorrow.',s:'Voy a trabajar mañana.',u:'El plan ya existía antes de hablar.'}];
const DIFS={'presente+continuo':'Rutina frente a este momento. Con every day, presente simple; con now, continuo.',
'pasadoreg+perfecto':'Con fecha terminada (yesterday, in 2020) va pasado simple. Sin fecha, o si todavía sigue, va perfecto.',
'pasadoreg+pasadocont':'El continuo es la acción larga de fondo; el simple es la acción corta que la interrumpe.',
'pasadoreg+usedto':'Pasado simple sirve para una vez o varias. Used to solo para hábitos o situaciones que ya no existen.',
'will+goingto':'Will: lo decido ahora. Going to: ya lo había decidido.',
'continuo+pasadocont':'La misma idea «en curso», movida en el tiempo: am, is, are ahora; was, were en el pasado.',
'presente+perfecto':'«Trabajo aquí desde 2020» no es I work: como empezó antes y sigue, es I have worked.',
'presente+usedto':'Presente simple: el hábito es de hoy. Used to: el hábito ya terminó.',
'presente+pasadoreg':'Lo habitual frente a lo que ya terminó. La pregunta cambia de do, does a did.',
'usedto+perfecto':'Used to dice que ya no ocurre. El perfecto suele indicar que sigue o que importa ahora.',
'pasadocont+usedto':'Continuo: una ocasión concreta en curso. Used to: un hábito largo que ya terminó.',
'continuo+goingto':'Se parecen por am, is, are. I am working: ahora. I am going to work: después.',
'presente+will':'El presente habla de lo habitual. Will mira hacia adelante.'};
