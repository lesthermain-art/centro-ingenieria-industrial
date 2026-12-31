/* Contenido del nivel 3 */
NIVEL(3,'Futuro y comparación','Hablar de planes, comparar, aconsejar y dar instrucciones');

LECCION({id:'will',t:'Futuro con will',
q:'Sirve para decisiones del momento, promesas y predicciones.',
f:[['Afirmativa','s:Sujeto=I|a:Futuro=will|v:Verbo base=call|c:Complemento=you'],['Negativa','s:Sujeto=I|a:Futuro=will|n:Negación=not|v:Verbo base=call|c:Complemento=you'],['Pregunta','a:Futuro=Will|s:Sujeto=you|v:Verbo base=call|c:Complemento=me?']],
d:[['will','marca el futuro. Es igual para todas las personas. Contracción: I’ll, she’ll.'],['will not','negación. En el habla: won’t.'],['Verbo base','sin to y sin s.']],
tb:[['I [will]a help you.','She [will]a come tomorrow.'],['I [will not]a help you. (won’t)','She [will not]a come tomorrow. (won’t)'],['[Will]a you help me?','[Will]a she come tomorrow?'],['Yes, I [will]a.','No, she [will not]a.']],
ej:[['I [will]a [open]v the door.','Yo abro la puerta. (lo decido ahora)'],['I [will]a [pay]v you tomorrow.','Le pagaré mañana. (promesa)'],['It [will]a [be]v cold tonight.','Hará frío esta noche. (predicción)'],['[Will]a you [help]v me?','¿Me ayudará?']],
er:['She will goes tomorrow.','She will go tomorrow.','Después de will el verbo va en su forma base, igual que después de can.'],
x:`
c|I ___ call you tomorrow. (futuro, con promesa)|will;'ll|Will es igual para todas las personas.
c|It will ___ hot tomorrow. (be)|be|Después de will, verbo base: be.
e|She will ___ tomorrow.|come;comes;to come|Verbo base, sin to y sin s.
e|They ___ pay today.|will not;not will;do not will|Not va después de will.
o|Le ayudaré mañana. (a usted)|I will help you tomorrow.|Sujeto + will + verbo.
o|¿Vendrá Ana a la reunión?|Will Ana come to the meeting?|Will pasa al inicio.
x|I will to call my boss.|Llamaré a mi jefe.|I will call my boss.;I am going to call my boss.|Después de will no va to.
x|He wills buy the car.|Él comprará el carro.|He will buy the car.;He is going to buy the car.|Will nunca lleva s.
t|Pase a negativa: She will work tomorrow.|She will not work tomorrow.|Will not o won’t.
t|Pase a pregunta: You will be here tomorrow.|Will you be here tomorrow?|Will antes del sujeto.
`,
r:['will + verbo base, igual para todos.','Decisión del momento, promesa o predicción.','Negativa: will not (won’t). Pregunta: Will you…?'],
k:'futuro will wont promesa prediccion decision mañana tomorrow voy a hare'});

LECCION({id:'goingto',t:'Futuro con going to',
q:'Sirve para planes ya decididos y para lo que se ve venir por una señal.',
f:[['Afirmativa','s:Sujeto=She|a:am / is / are=is|a:Plan=going to|v:Verbo base=buy|c:Complemento=a car'],['Negativa','s:Sujeto=She|a:am / is / are=is|n:Negación=not|a:Plan=going to|v:Verbo base=buy|c:Complemento=a car'],['Pregunta','a:Am / Is / Are=Is|s:Sujeto=she|a:Plan=going to|v:Verbo base=buy|c:Complemento=a car?']],
d:[['am / is / are','cambia según la persona. No se omite.'],['going to','no cambia. Equivale a «voy a», «va a».'],['Verbo base','la acción planeada.'],['Diferencia con will','going to: ya lo había decidido. will: lo decido en este momento.']],
tb:[['I [am going to]a work.','They [are going to]a eat.'],['I [am not going to]a work.','They [are not going to]a eat.'],['[Are]a you [going to]a work?','[Are]a they [going to]a eat?'],['Yes, I [am]a.','No, they [are not]a.']],
ej:[['I [am going to]a [buy]v a house.','Voy a comprar una casa.'],['Ana [is going to]a [study]v English.','Ana va a estudiar inglés.'],['We [are not going to]a [pay]v today.','No vamos a pagar hoy.'],['[Are]a you [going to]a [call]v him?','¿Va a llamarlo?']],
er:['I going to work tomorrow.','I am going to work tomorrow.','Falta am. Going to siempre necesita am, is o are.'],
x:`
c|She ___ going to buy a phone. (be, presente)|is|Con she: is.
c|They are going to ___ tomorrow. (come)|come|Después de going to, verbo base.
c|I ___ going to call Luis. (be, presente)|am|Con I: am.
e|Ana is going to ___ a book.|write;writes;writing|Verbo base.
e|___ you going to sell the car?|Are;Do;Will|Con going to se pregunta con to be.
o|Vamos a comer en casa.|We are going to eat at home.|We + are + going to + verbo.
o|¿Va él a trabajar mañana?|Is he going to work tomorrow?|Is pasa al inicio.
x|We going to see the house tomorrow.|Vamos a ver la casa mañana.|We are going to see the house tomorrow.;We will see the house tomorrow.|Falta are.
t|Pase a negativa: I am going to pay.|I am not going to pay.|Not va después de am.
t|Cambie will por going to: She will study tomorrow.|She is going to study tomorrow.|Will pasa a is going to.
`,
r:['am, is, are + going to + verbo base.','Plan ya decidido o señal evidente.','will = lo decido ahora; going to = ya lo decidí.'],
k:'going to futuro plan planes voy a diferencia will y going to gonna'});

LECCION({id:'pasadocont',t:'Pasado continuo',
q:'Sirve para una acción que estaba en curso en el pasado, a menudo cuando otra la interrumpió.',
f:[['Afirmativa','s:Sujeto=I|a:was / were=was|v:Verbo + ing=eating'],['Negativa','s:Sujeto=I|a:was / were=was|n:Negación=not|v:Verbo + ing=eating'],['Pregunta','a:Was / Were=Were|s:Sujeto=you|v:Verbo + ing=eating?'],['Con interrupción','s:Sujeto=I|a:was / were=was|v:Verbo + ing=eating|n:Conector=when|s:Sujeto=Ana|v:Pasado simple=called']],
d:[['was / were','was con I, he, she, it. were con you, we, they.'],['Verbo + ing','la acción larga, de fondo.'],['when + pasado simple','la acción corta que interrumpe.'],['while + continuo','«mientras»: While I was eating, Ana called.']],
tb:[['She [was]a [sleeping]v.','They [were]a [working]v.'],['She [was not]a [sleeping]v.','They [were not]a [working]v.'],['[Was]a she [sleeping]v?','[Were]a they [working]v?'],['Yes, she [was]a.','No, they [were not]a.']],
ej:[['I [was]a [working]v at eight.','Estaba trabajando a las ocho.'],['We [were]a [eating]v when Luis [came]v.','Estábamos comiendo cuando llegó Luis.'],['She [was not]a [sleeping]v.','Ella no estaba durmiendo.'],['What [were]a you [doing]v yesterday at eight?','¿Qué estaba haciendo ayer a las ocho?']],
er:['I was eat when you called.','I was eating when you called.','Después de was o were el verbo necesita ing para expresar «estaba comiendo».'],
x:`
c|They ___ working at eight yesterday. (be)|were|Con they: were.
c|I was ___ a book when you called. (read)|reading|Was + verbo con ing.
c|She ___ sleeping when I came home. (be)|was|Con she: was.
e|We were eating when Luis ___.|came;comes;coming|La acción corta que interrumpe va en pasado simple.
e|What ___ you doing yesterday at eight?|were;did;was|Con you: were.
o|Luis estaba escribiendo un correo.|Luis was writing an email.|Was + writing.
o|¿Estaban ellos trabajando ayer?|Were they working yesterday?|Were pasa al inicio.
x|We was working yesterday at eight.|Estábamos trabajando ayer a las ocho.|We were working yesterday at eight.;We were working at eight yesterday.|Con we: were.
t|Pase a negativa: Ana was reading.|Ana was not reading.;She was not reading.|Was + not + reading.
t|Pase a pasado continuo: They are speaking English.|They were speaking English.|Are pasa a were.
`,
r:['was, were + verbo con ing.','Acción de fondo; la que interrumpe va en pasado simple.','when + pasado simple; while + continuo.'],
k:'pasado continuo was were ing estaba haciendo when while mientras cuando interrumpe'});

LECCION({id:'comparativos',t:'Comparativos: -er than, more than',
q:'Sirven para comparar dos cosas: más que, menos que, tan como.',
f:[['Adjetivo corto','s:A=My car|v:is=is|a:Adjetivo + er=older|n:Comparación=than|c:B=your car'],['Adjetivo largo','s:A=My car|v:is=is|a:more + adjetivo=more expensive|n:Comparación=than|c:B=your car'],['Igualdad','s:A=My car|v:is=is|a:as + adjetivo + as=as old as|c:B=your car']],
d:[['+ er','adjetivos cortos: old, older. Consonante + y: busy, busier. Doble letra: big, bigger; hot, hotter.'],['more','adjetivos largos: more important. Con less: less expensive (menos caro).'],['than','«que» en comparaciones.'],['Irregulares','good, better (mejor) · bad, worse (peor).']],
tb:[['He is [older]a than me.','It is [more expensive]a than this one.'],['He is not [older]a than me.','It is not [more expensive]a than this one.'],['Is he [older]a than you?','Is it [more expensive]a than this one?'],['Yes, he is.','No, it is not.']],
ej:[['This house is [bigger]a than my house.','Esta casa es más grande que mi casa.'],['The phone is [more important]a than the book.','El teléfono es más importante que el libro.'],['My new job is [better]a.','Mi nuevo trabajo es mejor.'],['Today is not [as]a hot [as]a yesterday.','Hoy no hace tanto calor como ayer.']],
er:['My car is more old than your car.','My car is older than your car.','«Más» no siempre es more. Los adjetivos cortos llevan er; more es para los largos.'],
x:`
c|Ana is ___ than Luis. (old)|older;elder|Adjetivo corto: + er.
c|This box is ___ than that box. (big)|bigger|Dobla la g: bigger.
c|Your job is ___ than my job. (good)|better|Irregular: good, better.
c|Today is ___ than yesterday. (cold)|colder|Adjetivo corto: + er.
e|This car is ___ than that car.|more expensive;expensiver;most expensive|Adjetivo largo: more.
e|My house is smaller ___ your house.|than;that;as|En comparaciones, «que» es than.
o|Esta reunión es más importante que mi correo.|This meeting is more important than my email.|More + adjetivo largo + than.
x|This coffee is more bad than that coffee.|Este café es peor que ese café.|This coffee is worse than that coffee.|Irregular: bad, worse.
x|The city is bigger that the town.|La ciudad es más grande que el pueblo.|The city is bigger than the town.|Than, no that.
t|Diga lo mismo empezando con «My phone»: Your phone is newer than my phone. (use old)|My phone is older than your phone.;My phone is older than yours.|Si el suyo es más nuevo, el mío es más viejo.
`,
r:['Corto: adjetivo + er + than.','Largo: more + adjetivo + than.','better, worse. Igualdad: as old as.'],
k:'comparativo comparar mas que menos que than more er better worse as as tan como mejor peor igual'});

LECCION({id:'superlativos',t:'Superlativos: the -est, the most',
q:'Sirven para decir cuál es el más (o el menos) de un grupo.',
f:[['Adjetivo corto','s:Sujeto=This|v:is=is|a:the + adjetivo + est=the oldest|c:Grupo=house in the city'],['Adjetivo largo','s:Sujeto=This|v:is=is|a:the most + adjetivo=the most expensive|c:Grupo=house in the city']],
d:[['the','obligatorio, salvo que haya un posesivo: my best friend.'],['+ est','cortos: old, oldest; big, biggest; busy, busiest.'],['most','largos: the most important. Lo contrario: the least.'],['Irregulares','good, the best (el mejor) · bad, the worst (el peor).'],['in','el lugar del grupo va con in: in the city, in the world.']],
tb:[['She is [the oldest]a.','It is [the most important]a book.'],['She is not [the oldest]a.','It is not [the most important]a book.'],['Is she [the oldest]a?','Is it [the most important]a book?'],['Yes, she is.','No, it is not.']],
ej:[['Ana is [the best]a teacher in the school.','Ana es la mejor maestra de la escuela.'],['This is [the smallest]a key.','Esta es la llave más pequeña.'],['It is [the most expensive]a car in the city.','Es el carro más caro de la ciudad.'],['Yesterday was [the worst]a day of my life.','Ayer fue el peor día de mi vida.']],
er:['It is the house more big of the city.','It is the biggest house in the city.','El superlativo va antes del sustantivo, con the y est, y el lugar se dice con in.'],
x:`
c|This is the ___ house in the city. (old, superlativo)|oldest|Corto: + est.
c|Luis is the ___ man in the office. (busy, superlativo)|busiest|Busy cambia a busiest.
c|This is the ___ coffee in the city. (good, superlativo)|best|Irregular: good, the best.
e|It is the ___ important meeting of the year.|most;more;best|Adjetivo largo: the most.
e|She is ___ boss in the office.|the best;best;the better one|El superlativo lleva the.
e|That was the ___ day of my life. (el peor)|worst;baddest;worse|Irregular: bad, the worst.
o|Este es el teléfono más barato.|This is the cheapest phone.|The + adjetivo + est + sustantivo.
x|He is the most old man here.|Él es el hombre más viejo aquí.|He is the oldest man here.|Old es corto: oldest.
x|It is biggest city in the country.|Es la ciudad más grande del país.|It is the biggest city in the country.|Falta the.
t|Pase a superlativo (use the y termine con in the city): This car is expensive.|This car is the most expensive in the city.;This is the most expensive car in the city.;This car is the most expensive car in the city.|Adjetivo largo: the most.
`,
r:['Corto: the + adjetivo + est.','Largo: the most + adjetivo.','the best, the worst. Lugar con in.'],
k:'superlativo el mas la mas mejor peor the best worst most est least'});

LECCION({id:'cantidad',t:'Much, many, some, any',
q:'Sirven para hablar de cantidades. La clave es si el sustantivo se puede contar.',
f:[['Se cuenta','a:many / a few=many|c:Sustantivo en plural=books'],['No se cuenta','a:much / a little=much|c:Sustantivo en singular=money'],['Ambos','a:some / any / a lot of=some|c:Sustantivo=money, books']],
d:[['many','muchos, muchas. Con lo que se cuenta.'],['much','mucho, mucha. Con lo que no se cuenta (money, water, time). Sobre todo en negativa y pregunta.'],['some','algo de, algunos. En afirmativa y al ofrecer o pedir.'],['any','nada de, ningún, algo de. En negativa y pregunta.'],['a lot of','mucho o muchos. Sirve para ambos y es lo más usado en afirmativa.']],
tb:[['I have [some]a money.','There are [many]a people.'],['I do not have [any]a money.','There are not [many]a people.'],['Do you have [any]a money?','Are there [many]a people?'],['Yes, I do.','No, there are not.']],
ej:[['We need [some]a water.','Necesitamos algo de agua.'],['I do not have [much]a time.','No tengo mucho tiempo.'],['How [many]a books do you have?','¿Cuántos libros tiene?'],['Ana has [a lot of]a friends.','Ana tiene muchos amigos.']],
er:['I don’t have many money.','I don’t have much money.','Money no se cuenta en inglés (se cuentan los billetes, no «dineros»): much, no many.'],
x:`
e|How ___ money do you need?|much;many;any|Money no se cuenta: much.
e|How ___ people work here?|many;much;any|People se cuenta: many.
e|I do not have ___ keys.|any;some;much|En negativa: any.
c|There are not ___ cars today. (muchos)|many;a lot of|Cars se cuenta: many.
c|We do not have ___ time. (mucho)|much;a lot of|Time no se cuenta: much.
c|I have ___ money, but not a lot. (algo de)|some;a little|En afirmativa: some.
o|¿Tiene usted preguntas?|Do you have any questions?|En pregunta: any.
o|Hay algo de agua en la mesa.|There is some water on the table.|Afirmativa: some.
x|There are much people here.|Hay mucha gente aquí.|There are many people here.;There are a lot of people here.;There are lots of people here.|People es plural y se cuenta: many.
t|Pase a negativa: I have some books.|I do not have any books.;I have no books.|Some pasa a any en la negativa.
`,
r:['many + se cuenta; much + no se cuenta.','some en afirmativa; any en negativa y pregunta.','a lot of sirve para todo.'],
k:'much many some any a lot of cantidad mucho muchos algo ninguno contable incontable few little how much how many diferencia'});

LECCION({id:'objeto',t:'Pronombres de objeto',
q:'Sirven para decir quién recibe la acción: me, te, lo, la, nos, los.',
f:[['Después del verbo','s:Sujeto=I|v:Verbo=see|c:Objeto=her'],['Después de preposición','s:Sujeto=She|v:Verbo=works|n:Preposición=with|c:Objeto=me']],
d:[['me','me, mí. De I.'],['you','te, lo, la, los, las, usted. Igual que el sujeto.'],['him / her / it','de he / she / it.'],['us / them','de we / they.'],['Lugar','siempre después del verbo o de la preposición, nunca antes.']],
tb:[['I know [him]c.','She called [them]c.'],['I do not know [him]c.','She did not call [them]c.'],['Do you know [him]c?','Did she call [them]c?'],['Yes, I do.','No, she did not.']],
ej:[['Ana loves [him]c.','Ana lo ama.'],['My boss called [me]c.','Mi jefe me llamó.'],['I want to speak with [them]c.','Quiero hablar con ellos.'],['The book is good. I read [it]c every night.','El libro es bueno. Lo leo todas las noches.']],
er:['I him see every day.','I see him every day.','En español el pronombre va antes del verbo («lo veo»). En inglés va después.'],
x:`
e|That is Ana. I work with ___.|her;she;hers|Después de with: her.
e|Luis is here. Do you want to see ___?|him;he;his|Después del verbo: him.
e|The keys are new. I need ___.|them;they;it|Varias cosas, objeto: them.
c|We are busy. Can you help ___? (a nosotros)|us|De we: us.
c|I like this car. I want to buy ___.|it|Una cosa: it.
c|My boss gave ___ the money. (a mí)|me|De I: me.
o|Ella me llama todos los días.|She calls me every day.|El pronombre va después del verbo.
x|I her love.|La amo.|I love her.|Primero el verbo, después her.
x|He works with they.|Él trabaja con ellos.|He works with them.|Después de with: them.
t|Cambie «Ana and Luis» por un pronombre: I know Ana and Luis.|I know them.|Dos personas, objeto: them.
`,
r:['me, you, him, her, it, us, you, them.','Van después del verbo o de la preposición.','I see him. She works with us.'],
k:'pronombre objeto me him her it us them lo la le me nos les diferencia he y him she y her'});

LECCION({id:'modales',t:'Should, must, have to',
q:'Sirven para aconsejar (should) y para expresar obligación (must, have to).',
f:[['Consejo','s:Sujeto=You|a:Consejo=should|v:Verbo base=sleep'],['Obligación','s:Sujeto=She|a:Obligación=must|v:Verbo base=pay|c:Complemento=today'],['Obligación, lo más común','s:Sujeto=She|a:have to / has to=has to|v:Verbo base=pay|c:Complemento=today']],
d:[['should','debería. Es un consejo.'],['must','debe. Regla firme; suena formal.'],['have to / has to','tiene que. Usa do, does y did para negar y preguntar.'],['must not','prohibido hacerlo.'],['do not have to','no es necesario hacerlo.']],
tb:[['You [should]a go.','He [has to]a go.'],['You [should not]a go. (shouldn’t)','He [does not have to]a go. (no es necesario)'],['[Should]a I go?','[Does]a he [have to]a go?'],['Yes, you [should]a.','No, he [does not]a.']],
ej:[['You [should]a [sleep]v more.','Debería dormir más.'],['You [must not]a [open]v this door.','No debe abrir esta puerta. (prohibido)'],['Ana [has to]a [work]v on Monday.','Ana tiene que trabajar el lunes.'],['We [do not have to]a [pay]v today.','No tenemos que pagar hoy. (no es necesario)']],
er:['You must to pay.','You must pay.','Must y should van sin to. Solo have to lo lleva.'],
x:`
e|You look tired. You ___ sleep more. (consejo)|should;should to;has to|Consejo: should + verbo base.
e|You ___ open that box. It is prohibited.|must not;do not have to;should to|Prohibición: must not.
e|Today is a holiday. You ___ work. (no es necesario)|do not have to;must not;cannot to|No es necesario: do not have to.
c|She ___ to work on Monday. (have)|has|Con she: has to.
c|You should ___ your brother. (call)|call|Verbo base después de should.
o|Tengo que pagar la casa.|I have to pay for the house.|Have to + verbo base. Pagar por algo es pay for.
o|¿Debería comprar este carro?|Should I buy this car?|Should pasa al inicio.
x|He musts pay tomorrow.|Él debe pagar mañana.|He must pay tomorrow.;He has to pay tomorrow.|Must nunca lleva s.
x|You should to study English.|Usted debería estudiar inglés.|You should study English.|Should va sin to.
t|Pase a pregunta: She has to go.|Does she have to go?|Con have to se usa does, y has vuelve a have.
`,
r:['should = consejo; must = regla; have to = tener que.','should y must + verbo base, sin to.','must not = prohibido; do not have to = no es necesario.'],
k:'should must have to has to deber debe deberia tener que obligacion consejo prohibido mustnt dont have to necesario modal'});

LECCION({id:'imperativo',t:'Imperativo',
q:'Sirve para dar instrucciones, órdenes o hacer invitaciones.',
f:[['Afirmativa','v:Verbo base=Open|c:Complemento=the door'],['Negativa','a:Negación=Do not|v:Verbo base=open|c:Complemento=the door'],['Invitación','a:Invitación=Let’s|v:Verbo base=go|c:Complemento=home']],
d:[['Verbo base','la oración empieza con el verbo, sin sujeto. Es la excepción a la regla del sujeto.'],['Do not (don’t)','niega la orden.'],['please','suaviza. Va al inicio o al final.'],['Let’s','«vamos a…», me incluye a mí. Negativa: Let’s not.']],
tb:[['[Close]v the door.','[Let’s]a eat.'],['[Do not]a close the door. (don’t)','[Let’s not]a eat.'],['Can you close the door?','Can we eat?'],['Yes, I can.','Yes, we can.']],
nt:'El imperativo no tiene pregunta propia. Para pedir con cortesía se usa Can you…?',
ej:[['[Read]v this, please.','Lea esto, por favor.'],['[Do not]a [open]v the box.','No abra la caja.'],['[Let’s]a [go]v home.','Vamos a casa.'],['[Be]v careful.','Tenga cuidado.']],
er:['No open the door.','Do not open the door.','La orden negativa no se hace con no. Se hace con do not o don’t.'],
x:`
e|___ the door, please.|Close;Closes;To close|Verbo base, sin s y sin to.
e|___ be late.|Do not;Not;No|La orden negativa empieza con do not, también con be.
c|___ eat at home today. (vamos a, invitación)|Let's;Let us|Let’s + verbo base.
c|___ happy! (be)|Be|El imperativo de to be es be.
c|___ not call me at night. (do / does)|Do|El imperativo negativo siempre es do not.
o|No compre ese carro.|Do not buy that car.|Do not + verbo base.
o|Llame a su jefe hoy.|Call your boss today.|Empieza con el verbo, sin sujeto.
x|No speak now.|No hable ahora.|Do not speak now.|Do not, no «no».
x|Let's to go home.|Vamos a casa.|Let's go home.|Después de let’s no va to.
t|Pase a negativa: Write in the book.|Do not write in the book.|Se agrega do not al inicio.
`,
r:['Verbo base al inicio, sin sujeto.','Negativa: do not (don’t) + verbo.','Let’s + verbo = vamos a…'],
k:'imperativo orden ordenes instrucciones instruccion lets dont por favor please'});
