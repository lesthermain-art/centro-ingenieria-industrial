/* Contenido del nivel 2 */
NIVEL(2,'Presente y pasado','Contar lo que hace, lo que está haciendo y lo que hizo');

LECCION({id:'presente',t:'Presente simple',
q:'Sirve para rutinas, hechos y gustos: lo que pasa siempre o normalmente.',
f:[['I, you, we, they','s:Sujeto=I|v:Verbo base=work|c:Complemento=every day'],['He, she, it','s:Sujeto=She|v:Verbo + s=works|c:Complemento=every day']],
d:[['Verbo base','el verbo tal como aparece en el diccionario: work, eat, live.'],['Verbo + s','solo con he, she, it.'],['+ es','tras s, x, ch, sh y o: go, goes; do, does.'],['+ ies','consonante + y: study, studies.']],
tb:[['I [work]v here.','She [works]v here.'],['I [do not]a work here.','She [does not]a work here.'],['[Do]a you work here?','[Does]a she work here?'],['Yes, I [do]a.','No, she [does not]a.']],
ej:[['I [eat]v bread every day.','Como pan todos los días.'],['Luis [goes]v to the office at eight.','Luis va a la oficina a las ocho.'],['They [live]v in a small house.','Ellos viven en una casa pequeña.'],['Ana [studies]v English at night.','Ana estudia inglés por la noche.']],
er:['She work every day.','She works every day.','La s de he, she, it se olvida con facilidad porque en español la terminación cambia en todas las personas y en inglés solo en esta.'],
x:`
c|My brother ___ in the city. (live, presente)|lives|Mi hermano equivale a he: + s.
c|We ___ coffee every day. (drink, presente)|drink|Con we, verbo base.
c|Ana ___ to school every day. (go, presente)|goes|Go termina en o: + es.
c|He ___ English at night. (study, presente)|studies|Consonante + y: ies.
e|My friends ___ a new car.|want;wants;wanting|Varios amigos equivalen a they: sin s.
e|She ___ two books every week.|reads;reading;readies|Con she: + s.
o|Él come pan todos los días.|He eats bread every day.|Eats lleva s por he.
x|Luis work in an office.|Luis trabaja en una oficina.|Luis works in an office.|Luis equivale a he: works.
x|They lives here.|Ellos viven aquí.|They live here.|Con they no hay s.
t|Cambie «I» por «She»: I write an email every day.|She writes an email every day.|Con she: writes.
`,
r:['Rutinas, hechos y gustos.','he, she, it llevan s: works, goes, studies.','Los demás usan el verbo base.'],
k:'presente simple rutina habito s tercera persona siempre every day cuando lleva s works goes'});

LECCION({id:'dodoes',t:'Do y does',
q:'Sirven para negar y preguntar en presente simple. Son ayudantes: no se traducen.',
f:[['Negativa','s:Sujeto=She|a:do / does=does|n:Negación=not|v:Verbo base=work|c:Complemento=here'],['Pregunta','a:Do / Does=Does|s:Sujeto=she|v:Verbo base=work|c:Complemento=here?']],
d:[['do','con I, you, we, they.'],['does','con he, she, it.'],['Verbo base','sin s: does ya la lleva.'],['Excepción','to be y can no usan do ni does.']],
tb:[['I [like]v coffee.','He [likes]v coffee.'],['I [do not]a like coffee. (don’t)','He [does not]a like coffee. (doesn’t)'],['[Do]a you like coffee?','[Does]a he like coffee?'],['Yes, I [do]a.','No, he [does not]a.']],
ej:[['I [do not]a [eat]v bread.','No como pan.'],['Ana [does not]a [live]v here.','Ana no vive aquí.'],['[Do]a they [speak]v English?','¿Ellos hablan inglés?'],['[Does]a Luis [need]v help?','¿Luis necesita ayuda?']],
er:['Does she works here?','Does she work here?','La s aparece una sola vez. Si ya está en does, el verbo va sin s.'],
x:`
e|___ you live here?|Do;Does;Are|Con you: do.
e|___ your boss speak English?|Does;Do;Is|Su jefe equivale a he o she: does.
c|She ___ not drink coffee. (do / does)|does|Con she: does.
c|They ___ not work today. (do / does)|do|Con they: do.
c|Does he ___ help? (need)|need|Después de does, verbo base.
o|¿Quieren ellos una casa nueva?|Do they want a new house?|Do + sujeto + verbo base.
o|Luis no lee libros.|Luis does not read books.|Does not + verbo base.
x|He doesn't likes coffee.|A él no le gusta el café.|He does not like coffee.|Después de doesn’t, el verbo va sin s.
t|Pase a negativa: Ana works in the city.|Ana does not work in the city.;She does not work in the city.|Works pasa a does not work.
t|Pase a pregunta: They live here.|Do they live here?|Se pone do al inicio.
`,
r:['do: I, you, we, they. does: he, she, it.','Después va el verbo base, sin s.','Con to be y can no se usan: Are you…? Can you…?'],
k:'do does dont doesnt auxiliar negar preguntar presente cuando uso do o does diferencia ayudante'});

LECCION({id:'continuo',t:'Presente continuo',
q:'Sirve para lo que está pasando ahora mismo o en estos días.',
f:[['Afirmativa','s:Sujeto=She|a:am / is / are=is|v:Verbo + ing=working|c:Complemento=now'],['Negativa','s:Sujeto=She|a:am / is / are=is|n:Negación=not|v:Verbo + ing=working|c:Complemento=now'],['Pregunta','a:Am / Is / Are=Is|s:Sujeto=she|v:Verbo + ing=working|c:Complemento=now?']],
d:[['am / is / are','el verbo to be hace de ayudante. No se omite.'],['Verbo + ing','la acción en curso. Write, writing (pierde la e); run, running (dobla la letra final).'],['Verbos de estado','want, need, like, know y have (tener) no suelen ir en continuo.']],
tb:[['I [am]a [reading]v.','They [are]a [reading]v.'],['I [am not]a [reading]v.','They [are not]a [reading]v.'],['[Am]a I [reading]v?','[Are]a they [reading]v?'],['Yes, I [am]a.','No, they [are not]a.']],
nt:'Comparación: I work here (es mi trabajo, siempre). I am working now (en este momento).',
ej:[['I [am]a [eating]v now.','Estoy comiendo ahora.'],['Ana [is]a [writing]v an email.','Ana está escribiendo un correo.'],['We [are not]a [working]v today.','No estamos trabajando hoy.'],['[Are]a you [sleeping]v?','¿Está durmiendo?']],
er:['She working now.','She is working now.','Falta «está». El verbo con ing necesita am, is o are.'],
x:`
c|They are ___ English now. (study)|studying|Study + ing, sin quitar la y.
c|Luis ___ sleeping now. (be)|is|Con Luis: is.
c|She is ___ an email. (write)|writing|Write pierde la e: writing.
e|I ___ coffee every day.|drink;am drinking;drinking|Es una rutina (every day): presente simple.
e|Look! Ana ___ now.|is running;runs;running|Pasa en este momento: continuo.
o|¿Está él trabajando ahora?|Is he working now?|Is pasa al inicio.
x|I am want a coffee.|Quiero un café.|I want a coffee.;I want coffee.|Want es verbo de estado: presente simple, sin am.
x|We eating bread.|Estamos comiendo pan.|We are eating bread.|Falta are.
t|Pase a negativa: He is reading.|He is not reading.|Not va después de is.
t|Pase a presente continuo: Ana buys a book. (agregue now al final)|Ana is buying a book now.|Is + buying.
`,
r:['am, is, are + verbo con ing.','Para lo que ocurre ahora.','want, need, like, know: en presente simple.'],
k:'presente continuo progresivo ing ahora now estoy haciendo diferencia presente simple y continuo gerundio am is are'});

LECCION({id:'waswere',t:'Was, were',
q:'Es el pasado de to be. Sirve para decir cómo era, estaba o dónde estaba algo.',
f:[['Afirmativa','s:Sujeto=She|v:was / were=was|c:Complemento=here'],['Negativa','s:Sujeto=She|v:was / were=was|n:Negación=not|c:Complemento=here'],['Pregunta','v:Was / Were=Was|s:Sujeto=she|c:Complemento=here?']],
d:[['was','con I, he, she, it. Pasado de am e is.'],['were','con you, we, they. Pasado de are.'],['not','was not (wasn’t), were not (weren’t).']],
tb:[['I [was]v tired.','They [were]v tired.'],['I [was not]v tired. (wasn’t)','They [were not]v tired. (weren’t)'],['[Was]v she tired?','[Were]v they tired?'],['Yes, she [was]v.','No, they [were not]v.']],
ej:[['I [was]v at home yesterday.','Estaba en casa ayer.'],['The house [was]v expensive.','La casa era cara.'],['We [were not]v happy.','No estábamos felices.'],['[Were]v you busy yesterday?','¿Estuvo ocupado ayer?']],
er:['You was here yesterday.','You were here yesterday.','You siempre va con were, aunque hable con una sola persona.'],
x:`
c|She ___ busy yesterday. (be)|was|Con she: was.
c|We ___ in the office yesterday. (be)|were|Con we: were.
c|I ___ tired yesterday. (be)|was|Con I: was.
e|___ you at home yesterday?|Were;Was;Did|Con you: were. To be no usa did.
e|The books ___ cheap.|were;was;did|Varios libros: were.
o|Luis no estaba aquí ayer.|Luis was not here yesterday.|Not va después de was.
o|¿Estaban ellos cansados?|Were they tired?|Were pasa al inicio.
x|Did you were busy yesterday?|¿Estuvo usted ocupado ayer?|Were you busy yesterday?|To be pregunta solo, sin did.
t|Pase a pasado (use yesterday en lugar de today): Ana is happy today.|Ana was happy yesterday.;She was happy yesterday.|Is pasa a was.
t|Pase a negativa: They were at home.|They were not at home.|Were + not.
`,
r:['I, he, she, it was. You, we, they were.','Negativa: was not, were not.','Pregunta: Was she…? Were they…?, sin did.'],
k:'was were pasado to be era estaba fui fue estuvo wasnt werent'});

LECCION({id:'pasadoreg',t:'Pasado simple: verbos regulares',
q:'Sirve para acciones que ya terminaron. La mayoría de los verbos solo agrega ed.',
f:[['Afirmativa','s:Sujeto=I|v:Verbo + ed=worked|c:Complemento=yesterday']],
d:[['+ ed','regla general: work, worked. Es igual para todas las personas.'],['+ d','si termina en e: live, lived.'],['+ ied','consonante + y: study, studied. Vocal + y: play, played.'],['Expresiones','yesterday (ayer), last week (la semana pasada), two days ago (hace dos días).']],
tb:[['I [worked]v yesterday.','She [worked]v yesterday.'],['I [did not]a work yesterday.','She [did not]a work yesterday.'],['[Did]a you work yesterday?','[Did]a she work yesterday?'],['Yes, I [did]a.','No, she [did not]a.']],
ej:[['We [opened]v the box.','Abrimos la caja.'],['Ana [studied]v last night.','Ana estudió anoche.'],['I [lived]v here two years ago.','Viví aquí hace dos años.'],['Luis [called]v his boss yesterday.','Luis llamó a su jefe ayer.']],
er:['I work yesterday.','I worked yesterday.','Decir yesterday no basta: el verbo también debe ir en pasado.'],
x:`
c|They ___ in the city last year. (live)|lived|Termina en e: solo + d.
c|Ana ___ English last night. (study)|studied|Consonante + y: ied.
c|I ___ the door. (open, ayer)|opened|Regla general: + ed.
c|He ___ help yesterday. (need)|needed|Need + ed.
e|She ___ here two days ago.|worked;works;work|Two days ago es pasado.
e|We ___ with the dog yesterday.|played;plaied;plays|Vocal + y: solo + ed.
o|Luis llamó a Ana ayer.|Luis called Ana yesterday.|Called y el tiempo al final.
x|Yesterday I work in the office.|Ayer trabajé en la oficina.|Yesterday I worked in the office.|Falta ed en el verbo.
t|Pase a pasado (use yesterday en lugar de every day): I open the office every day.|I opened the office yesterday.|Open pasa a opened.
t|Pase a pasado (use last week en lugar de every week): Ana calls her brother every week.|Ana called her brother last week.;Last week Ana called her brother.|Calls pasa a called, sin s.
`,
r:['Verbo + ed, igual para todas las personas.','live, lived; study, studied; play, played.','Con yesterday, last week o two days ago.'],
k:'pasado simple regular ed worked ayer yesterday last ago termino hice'});

LECCION({id:'pasadoirr',t:'Pasado simple: 25 verbos irregulares',
q:'Los verbos más usados no llevan ed: tienen su propia forma de pasado y hay que reconocerla.',
f:[['Afirmativa','s:Sujeto=She|v:Verbo en pasado=went|c:Complemento=home']],
d:[['Verbo en pasado','la segunda forma de la lista. Es igual para todas las personas.'],['Negativa y pregunta','usan did y el verbo base. Se ven en la lección siguiente.']],
irr:'be:was / were:been:ser, estar;have:had:had:tener;do:did:done:hacer;go:went:gone:ir;come:came:come:venir;see:saw:seen:ver;eat:ate:eaten:comer;drink:drank:drunk:beber, tomar;buy:bought:bought:comprar;make:made:made:hacer, preparar;read:read (se lee «red»):read:leer;write:wrote:written:escribir;speak:spoke:spoken:hablar;sleep:slept:slept:dormir;take:took:taken:tomar, llevar;give:gave:given:dar;get:got:gotten / got:obtener, recibir;know:knew:known:saber, conocer;think:thought:thought:pensar;say:said:said:decir;tell:told:told:decir (a alguien), contar;find:found:found:encontrar;leave:left:left:salir, dejar;pay:paid:paid:pagar;meet:met:met:conocer, reunirse',
tb:[['I [went]v home.','She [went]v home.'],['I [did not]a go home.','She [did not]a go home.'],['[Did]a you go home?','[Did]a she go home?'],['Yes, I [did]a.','No, she [did not]a.']],
ej:[['I [bought]v a car last year.','Compré un carro el año pasado.'],['Ana [ate]v an apple.','Ana comió una manzana.'],['They [went]v to the city yesterday.','Fueron a la ciudad ayer.'],['We [had]v a meeting.','Tuvimos una reunión.']],
er:['She goed home.','She went home.','Los verbos irregulares no llevan ed. Go tiene su propio pasado: went.'],
x:`
c|I ___ Ana yesterday. (see)|saw|See, saw.
c|He ___ a new phone last week. (buy)|bought|Buy, bought.
c|We ___ two coffees yesterday. (drink)|drank|Drink, drank.
c|She ___ an email last night. (write)|wrote|Write, wrote.
c|They ___ the key yesterday. (find)|found|Find, found.
e|Luis ___ to the office yesterday.|went;goed;goes|Go, went.
e|My boss ___ me money last week.|gave;gived;gives|Give, gave.
o|Comimos pan ayer.|We ate bread yesterday.|Eat, ate. El sujeto we se dice.
x|I maked a coffee yesterday.|Preparé un café ayer.|I made a coffee yesterday.;I made coffee yesterday.|Make, made.
t|Pase a pasado (use yesterday en lugar de every day): Ana comes here every day.|Ana came here yesterday.|Come, came.
`,
r:['Forma propia, igual para todas las personas.','went, had, did, came, saw, ate, bought, made, said…','Solo cambia en afirmativa: después de did vuelve la base.'],
k:'pasado irregular irregulares verbos lista went had saw ate bought made said took gave got 25 participio'});

LECCION({id:'did',t:'Did: negar y preguntar en pasado',
q:'Sirve para negar y preguntar en pasado simple con cualquier verbo, regular o irregular.',
f:[['Negativa','s:Sujeto=She|a:Ayudante=did|n:Negación=not|v:Verbo base=go|c:Complemento=home'],['Pregunta','a:Ayudante=Did|s:Sujeto=she|v:Verbo base=go|c:Complemento=home?']],
d:[['did','ayudante del pasado, igual para todas las personas.'],['Verbo base','sin ed y sin forma irregular: did ya marca el pasado.'],['Excepción','to be no usa did: Was she here?']],
tb:[['They [ate]v bread.','He [worked]v yesterday.'],['They [did not]a eat bread. (didn’t)','He [did not]a work yesterday. (didn’t)'],['[Did]a they eat bread?','[Did]a he work yesterday?'],['Yes, they [did]a.','No, he [did not]a.']],
ej:[['I [did not]a [see]v Ana.','No vi a Ana.'],['Luis [did not]a [call]v me yesterday.','Luis no me llamó ayer.'],['[Did]a you [buy]v the book?','¿Compró usted el libro?'],['[Did]a they [come]v last night?','¿Vinieron ellos anoche?']],
er:['Did you went home?','Did you go home?','El pasado se marca una sola vez. Si ya está did, el verbo vuelve a su forma base.'],
x:`
c|___ you see Luis yesterday?|Did|Pregunta en pasado: did.
c|Did she ___ the car? (buy)|buy|Después de did, verbo base.
c|I did not ___ yesterday. (sleep)|sleep|Después de did not, verbo base.
e|They ___ to the meeting yesterday.|did not come;did not came;do not came|Did not + verbo base.
e|___ Ana at home yesterday?|Was;Did;Were|To be no usa did: was con Ana.
o|¿Escribió él el correo?|Did he write the email?|Did + sujeto + verbo base.
o|No encontramos las llaves.|We did not find the keys.|Did not + find.
x|He didn't ate the bread.|Él no se comió el pan.|He did not eat the bread.|Después de didn’t: eat.
t|Pase a negativa: I went to the office.|I did not go to the office.|Went vuelve a go.
t|Pase a pregunta: She paid the money.|Did she pay the money?|Paid vuelve a pay.
`,
r:['did not (didn’t) + verbo base.','Did + sujeto + verbo base?','Did marca el pasado: el verbo no cambia.','Con to be: was o were, sin did.'],
k:'did didnt pasado negar negativa pregunta auxiliar did not cuando uso did'});

LECCION({id:'wh',t:'Preguntas: what, where, when, why, who, how',
q:'Sirven para pedir información, no solo un sí o un no.',
f:[['Con ayudante','c:Palabra=Where|a:Ayudante=do|s:Sujeto=you|v:Verbo base=live?'],['Con to be','c:Palabra=Where|v:am / is / are=is|s:Sujeto=Ana?'],['Who como sujeto','s:Quién=Who|v:Verbo=works|c:Complemento=here?']],
d:[['Palabra','what qué · where dónde · when cuándo · why por qué · who quién · how cómo.'],['Ayudante','do, does, did, can, am, is, are: va antes del sujeto.'],['Who como sujeto','si pregunto quién hace la acción, no hay do ni does.'],['how + palabra','how much cuánto · how many cuántos · how old qué edad.']],
tb:[['You live [here]c.','Ana is [here]c.'],['You [do not]a live here.','Ana [is not]v here.'],['[Where]c [do]a you live?','[Where]c [is]v Ana?'],['[In the city]c.','[At home]c.']],
ej:[['[What]c [do]a you want?','¿Qué quiere?'],['[When]c [did]a she call?','¿Cuándo llamó ella?'],['[Why]c [are]a you tired?','¿Por qué está cansado?'],['[Who]s [works]v here?','¿Quién trabaja aquí?']],
er:['Where you live?','Where do you live?','La palabra de pregunta no basta. Hace falta el ayudante antes del sujeto: do, does, did o to be.'],
x:`
e|___ do you live? In the city.|Where;When;Who|La respuesta es un lugar: where.
e|___ is she tired? Because she works at night.|Why;Where;What|Because responde a why.
e|___ is that man? He is my boss.|Who;When;Where|La respuesta es una persona: who.
c|Where ___ Ana live? (do / does)|does|Ana equivale a she: does.
c|What ___ you eat yesterday? (ayudante en pasado)|did|Yesterday pide did.
c|How ___ people work here? (cuántas)|many|People se cuenta: how many.
o|¿Qué quiere Luis?|What does Luis want?|Palabra + ayudante + sujeto + verbo.
o|¿Cuándo es la reunión?|When is the meeting?|Con to be no hay do.
x|Why she is here?|¿Por qué está ella aquí?|Why is she here?|En la pregunta, is va antes de she.
x|Where did you went?|¿Adónde fue usted?|Where did you go?|Después de did, verbo base.
`,
r:['Palabra + ayudante + sujeto + verbo base.','Con to be: palabra + is, are + sujeto.','Who como sujeto no lleva ayudante: Who works here?'],
k:'preguntas what where when why who how que donde cuando por que quien como cuanto cuantos wh interrogativas'});

LECCION({id:'inonat',t:'In, on, at',
q:'Sirven para ubicar en el tiempo y en el espacio. Van de lo más amplio a lo más exacto.',
f:[['Amplio','a:Preposición=in|c:Mes, año, ciudad, interior=2026'],['Intermedio','a:Preposición=on|c:Día, fecha, superficie=Monday'],['Exacto','a:Preposición=at|c:Hora, punto exacto=eight']],
d:[['in','meses, años, ciudades, países e interiores: in May, in the box. También in the morning.'],['on','días, fechas y superficies: on Monday, on the table.'],['at','horas y puntos exactos: at eight, at the door. También at night, at home, at work.']],
tb:[['The meeting is [on Monday]c.','The key is [in the box]c.'],['The meeting is not [on Monday]c.','The key is not [in the box]c.'],['Is the meeting [on Monday]c?','Is the key [in the box]c?'],['Yes, it is.','No, it is not.']],
ej:[['I work [at night]c.','Trabajo de noche.'],['Ana came [in 2020]c.','Ana vino en 2020.'],['The phone is [on the table]c.','El teléfono está sobre la mesa.'],['We eat [at eight]c.','Comemos a las ocho.']],
er:['The meeting is in Monday.','The meeting is on Monday.','En español basta con «el lunes». En inglés los días llevan on, no in: on Monday.'],
x:`
e|The meeting is ___ eight.|at;in;on|Hora exacta: at.
e|She came ___ Monday.|on;in;at|Día: on.
e|I bought the house ___ 2020.|in;on;at|Año: in.
c|The book is ___ the table. (sobre)|on|Superficie: on.
c|They live ___ the city. (en)|in|Lugar amplio: in.
c|I read ___ night.|at|Expresión fija: at night.
c|The keys are ___ the box. (dentro)|in;inside|Interior: in.
o|Trabajo en la mañana.|I work in the morning.|Expresión fija: in the morning.
x|My brother is in home.|Mi hermano está en casa.|My brother is at home.;My brother is home.|Expresión fija: at home.
x|I work the Monday.|Trabajo el lunes.|I work on Monday.;I am working on Monday.;I work Monday.;I work on Mondays.|Los días llevan on y no llevan the.
`,
r:['in: mes, año, ciudad, interior.','on: día, fecha, superficie.','at: hora y punto exacto; at home, at work, at night.'],
k:'in on at preposicion preposiciones tiempo lugar hora dia mes ano cuando uso in on at en'});
