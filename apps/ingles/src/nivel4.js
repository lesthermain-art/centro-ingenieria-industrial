/* Contenido del nivel 4 */
NIVEL(4,'Intermedio','Unir ideas, hablar de experiencias y plantear condiciones');

LECCION({id:'perfecto',t:'Presente perfecto',
q:'Sirve para experiencias, para lo que empezó antes y sigue, y para resultados que importan ahora.',
f:[['Afirmativa','s:Sujeto=She|a:have / has=has|v:Participio=seen|c:Complemento=the house'],['Negativa','s:Sujeto=She|a:have / has=has|n:Negación=not|v:Participio=seen|c:Complemento=the house'],['Pregunta','a:Have / Has=Has|s:Sujeto=she|v:Participio=seen|c:Complemento=the house?']],
d:[['have / has','ayudante: has con he, she, it; have con los demás. Equivale a «he, ha, hemos, han».'],['Participio','regulares: igual que el pasado (worked). Irregulares: tercera forma (seen, eaten, written).'],['ever / never','alguna vez / nunca. Van antes del participio.'],['Contracciones','I’ve, she’s, haven’t, hasn’t.']],
tb:[['I [have]a [eaten]v.','She [has]a [worked]v here.'],['I [have not]a [eaten]v. (haven’t)','She [has not]a [worked]v here. (hasn’t)'],['[Have]a you [eaten]v?','[Has]a she [worked]v here?'],['Yes, I [have]a.','No, she [has not]a.']],
ej:[['I [have]a [read]v this book.','He leído este libro.'],['Ana [has]a never [seen]v the ocean.','Ana nunca ha visto el mar.'],['We [have not]a [paid]v the money.','No hemos pagado el dinero.'],['[Have]a you ever [been]v to New York?','¿Alguna vez ha estado en Nueva York?']],
er:['I have saw that car.','I have seen that car.','Después de have va el participio (tercera forma), no el pasado: see, saw, seen.'],
x:`
c|She ___ written the email. (have)|has|Con she: has.
c|I have never ___ that. (eat)|eaten|Eat, ate, eaten.
c|They have ___ the car. (buy)|bought|Buy, bought, bought.
c|Have you ever ___ to my boss? (speak)|spoken|Speak, spoke, spoken.
e|Luis has ___ home. (ya se fue a casa)|gone;went;go|Go, went, gone.
e|___ Ana called you?|Has;Have;Is|Ana equivale a she: has.
o|Hemos trabajado aquí.|We have worked here.|Have + participio.
o|¿Ha visto usted mis llaves?|Have you seen my keys?|Have pasa al inicio.
x|He have finished the book.|Él ha terminado el libro.|He has finished the book.|Con he: has.
t|Pase a negativa: They have found the key.|They have not found the key.|Have + not + participio.
`,
r:['have, has + participio.','Experiencias, algo que sigue o resultado presente.','ever en preguntas, never para «nunca».'],
k:'presente perfecto have has participio he hecho ha visto ever never experiencia been gone'});

LECCION({id:'perfvspas',t:'Presente perfecto o pasado simple',
q:'Sirve para elegir bien entre «I have seen» e «I saw». La clave es si se dice cuándo.',
f:[['Sin fecha: perfecto','s:Sujeto=I|a:have / has=have|v:Participio=seen|c:Complemento=that house'],['Con fecha: pasado simple','s:Sujeto=I|v:Pasado=saw|c:Complemento=that house|c:Cuándo=yesterday']],
d:[['Presente perfecto','no dice cuándo, o el período sigue abierto. Con ever, never, so far (hasta ahora).'],['Pasado simple','dice cuándo o el momento ya cerró. Con yesterday, last year, in 2020, two days ago.'],['When…?','siempre pregunta con did.']],
tb:[['I [have seen]a it. (sin fecha)','I [saw]v it yesterday. (con fecha)'],['I [have not seen]a it.','I [did not see]a it yesterday.'],['[Have]a you [seen]v it?','[Did]a you [see]v it yesterday?'],['Yes, I [have]a.','Yes, I [did]a.']],
ej:[['I [have been]a to the city many times.','He estado en la ciudad muchas veces.'],['I [went]v to the city last week.','Fui a la ciudad la semana pasada.'],['Ana [has]a never [bought]v a car.','Ana nunca ha comprado un carro.'],['When [did]a you [buy]v the house?','¿Cuándo compró la casa?']],
er:['I have seen Ana yesterday.','I saw Ana yesterday.','En algunas regiones se dice «la he visto ayer», pero en inglés una fecha terminada obliga a usar pasado simple.'],
x:`
e|I ___ Luis yesterday.|saw;have seen;have saw|Yesterday es fecha terminada: pasado simple.
e|She ___ here in 2020.|worked;has worked;have worked|In 2020 es fecha terminada: pasado simple.
e|I ___ never eaten that.|have;did;was|Never + participio: perfecto.
e|When ___ you buy the phone?|did;have;has|When pregunta por una fecha: did.
c|They ___ home two days ago. (go)|went|Two days ago: pasado simple.
c|Have you ever ___ a book? (write)|written|Perfecto: participio.
c|Ana ___ me last night. (call)|called;phoned|Last night: pasado simple.
o|Nunca he visto esa casa.|I have never seen that house.|Sin fecha: perfecto. Never va antes del participio.
x|I have bought this car last year.|Compré este carro el año pasado.|I bought this car last year.|Last year es fecha terminada.
x|When have you seen Ana?|¿Cuándo vio usted a Ana?|When did you see Ana?|When pide did + verbo base.
`,
r:['¿Digo cuándo? Pasado simple: I saw it yesterday.','¿No digo cuándo? Perfecto: I have seen it.','When…? siempre con did.'],
k:'diferencia presente perfecto y pasado simple have seen saw cuando uso perfecto o pasado fecha'});

LECCION({id:'forsince',t:'For, since',
q:'Sirven para decir desde cuándo o durante cuánto tiempo pasa algo que todavía sigue.',
f:[['Duración','s:Sujeto=I|a:have / has=have|v:Participio=lived|c:Lugar=here|n:Duración=for|c:Cantidad de tiempo=two years'],['Inicio','s:Sujeto=I|a:have / has=have|v:Participio=lived|c:Lugar=here|n:Inicio=since|c:Momento de inicio=2020']],
d:[['for','durante, por. Con una cantidad de tiempo: two days, a week, ten years.'],['since','desde. Con el momento en que empezó: 2020, Monday, yesterday.'],['Presente perfecto','se usa porque la situación sigue hoy.'],['How long…?','¿cuánto tiempo hace que…?']],
tb:[['I have worked here [for two years]c.','She has been here [since Monday]c.'],['I have not worked [for two years]c.','She has not been here [since Monday]c.'],['Have you worked here [for two years]c?','Has she been here [since Monday]c?'],['Yes, I have.','No, she has not.']],
ej:[['We have lived here [for]a ten years.','Vivimos aquí desde hace diez años.'],['Luis has worked here [since]a 2020.','Luis trabaja aquí desde 2020.'],['I have known Ana [for]a a long time.','Conozco a Ana desde hace mucho tiempo.'],['How long [have]a you [been]v here?','¿Cuánto tiempo lleva aquí?']],
er:['I live here since 2020.','I have lived here since 2020.','En español usamos presente («vivo aquí desde…»). En inglés, si empezó antes y sigue, va presente perfecto.'],
x:`
e|I have worked here ___ five years.|for;since;from|Cantidad de tiempo: for.
e|She has lived here ___ 2020.|since;for;in|Momento de inicio: since.
e|We have been here ___ Monday.|since;for;at|Momento de inicio: since.
c|They have had this car ___ two weeks.|for|Cantidad de tiempo: for.
c|I have not seen him ___ yesterday.|since|Momento de inicio: since.
c|Ana has ___ here for ten years. (work)|worked|Has + participio.
o|Luis ha vivido aquí por dos años.|Luis has lived here for two years.|Has lived + for + cantidad.
x|I work here since Monday.|Trabajo aquí desde el lunes.|I have worked here since Monday.;I have been working here since Monday.|Empezó antes y sigue: presente perfecto.
x|She has been my boss since three years.|Ella es mi jefa desde hace tres años.|She has been my boss for three years.|Three years es una cantidad: for.
t|Cambie «for one year» por «since 2020»: I have studied English for one year.|I have studied English since 2020.|Since + momento de inicio.
`,
r:['for + cantidad: for two years.','since + inicio: since 2020.','Se usa con presente perfecto, no con presente simple.'],
k:'for since desde hace durante cuanto tiempo how long desde cuando diferencia for y since llevo'});

LECCION({id:'cond0',t:'Condicional 0: siempre es así',
q:'Sirve para hechos y resultados que siempre se cumplen.',
f:[['Condición primero','n:Condición=If|s:Sujeto=I|v:Presente simple=drink|c:Complemento=coffee,|s:Sujeto=I|v:Presente simple=do not sleep'],['Resultado primero','s:Sujeto=I|v:Presente simple=do not sleep|n:Condición=if|s:Sujeto=I|v:Presente simple=drink|c:Complemento=coffee']],
d:[['If','si (sin tilde), la condición.'],['Presente simple','en las dos partes.'],['Coma','solo cuando la condición va primero.'],['When','puede reemplazar a if: siempre que pasa.']],
tb:[['If I [work]v at night, I [am]v tired.'],['If I [do not sleep]a, I [am not]v happy.'],['What [do]a you [do]v if you [are]v tired?'],['I [sleep]v.']],
ej:[['If you [heat]v water, it [gets]v hot.','Si calienta agua, se pone caliente.'],['If I [have]v time, I [read]v.','Si tengo tiempo, leo.'],['She [calls]v me if she [needs]v help.','Ella me llama si necesita ayuda.'],['If people [do not eat]a, they [get]v tired.','Si la gente no come, se cansa.']],
er:['If I will be tired, I sleep.','If I am tired, I sleep.','Para un hecho habitual, las dos partes van en presente simple.'],
x:`
c|If she ___ time, she reads. (have)|has|Presente simple con she: has.
c|If I am tired, I ___ coffee. (drink, siempre)|drink|Hábito: presente simple en ambas partes.
c|If he ___ not sleep, he is tired. (do / does)|does|Con he: does not.
e|If you ___ water, it gets hot.|heat;heated;will heat|Hecho general: presente simple.
e|He always calls me ___ he needs money.|if;because of;that|Condición: if.
o|Si tengo tiempo, leo un libro.|If I have time, I read a book.|If + presente, presente.
o|Ana no trabaja si está cansada.|Ana does not work if she is tired.|El sujeto se dice en las dos partes.
x|If I will have money, I always buy books.|Si tengo dinero, siempre compro libros.|If I have money, I always buy books.|Después de if no va will.
x|If is cold, I drink coffee.|Si hace frío, tomo café.|If it is cold, I drink coffee.|Falta el sujeto it.
t|Empiece con el resultado: If I work at night, I drink coffee.|I drink coffee if I work at night.|Al cambiar el orden, desaparece la coma.
`,
r:['If + presente, presente.','Hechos y hábitos: siempre es así.','Coma solo si if va primero.'],
k:'condicional cero 0 if si siempre hecho presente zero conditional'});

LECCION({id:'cond1',t:'Condicional 1: es posible',
q:'Sirve para algo que puede pasar de verdad y su resultado futuro.',
f:[['Condición primero','n:Condición=If|s:Sujeto=I|v:Presente simple=have|c:Complemento=time,|s:Sujeto=I|a:Futuro=will|v:Verbo base=call|c:Complemento=you']],
d:[['If + presente simple','la condición. Aunque hable del futuro, aquí no va will.'],['will + verbo base','el resultado.'],['can, should, imperativo','también pueden ir en el resultado: If you are tired, sleep.']],
tb:[['If she [comes]v, I [will]a help her.'],['If she [does not come]a, I [will not]a work.'],['[Will]a you help me if I [come]v?'],['Yes, I [will]a.']],
ej:[['If I [have]v money, I [will buy]a a car.','Si tengo dinero, compraré un carro.'],['She [will be]a happy if you [call]v.','Ella estará feliz si usted llama.'],['If you [do not study]a, you [will not learn]a.','Si no estudia, no aprenderá.'],['What [will]a you [do]v if they [do not pay]a?','¿Qué hará si ellos no pagan?']],
er:['If it will be cold, I will stay at home.','If it is cold, I will stay at home.','Will va solo en el resultado, nunca pegado a if.'],
x:`
c|If I ___ time tomorrow, I will call you. (have)|have|Después de if, presente simple.
c|If she comes, we ___ eat at home. (futuro)|will|El resultado lleva will.
c|He will buy the house if he ___ the money. (find)|finds|Presente simple con he: + s.
e|If you ___ now, you will see Ana.|come;will come;came|Después de if no va will.
e|If they do not pay, I ___ work.|will not;did not;am not|Resultado futuro: will not.
o|Si tengo dinero, compraré un carro.|If I have money, I will buy a car.|If + presente, will + verbo.
o|¿Qué hará usted si ella no viene?|What will you do if she does not come?|Will en el resultado, presente después de if.
x|If I will see Luis, I will tell him.|Si veo a Luis, le diré.|If I see Luis, I will tell him.|Después de if no va will.
x|If she will not come, I will go home.|Si ella no viene, me iré a casa.|If she does not come, I will go home.|Negación en presente: does not come.
t|Empiece con el resultado: If you help me, I will pay you.|I will pay you if you help me.|El orden cambia, los tiempos no.
`,
r:['If + presente simple, will + verbo base.','Situación posible y real.','Nunca will justo después de if.'],
k:'condicional primero 1 if si will posible futuro first conditional'});

LECCION({id:'cond2',t:'Condicional 2: imaginario',
q:'Sirve para imaginar algo que hoy no es real o es poco probable, y para aconsejar.',
f:[['Condición primero','n:Condición=If|s:Sujeto=I|v:Pasado simple=had|c:Complemento=money,|s:Sujeto=I|a:Resultado=would|v:Verbo base=buy|c:Complemento=a house']],
d:[['If + pasado simple','la condición imaginaria. Usa el pasado, pero habla del presente.'],['were','con to be se recomienda were para todas las personas: If I were…'],['would + verbo base','el resultado: compraría, iría. Contracción: I’d, she’d.'],['If I were you','«yo que usted», para aconsejar.']],
tb:[['If I [had]v time, I [would]a help.'],['If I [did not have]a time, I [would not]a help.'],['[Would]a you help if you [had]v time?'],['Yes, I [would]a.']],
ej:[['If I [had]v money, I [would buy]a a house.','Si tuviera dinero, compraría una casa.'],['If she [were]v here, she [would help]a us.','Si ella estuviera aquí, nos ayudaría.'],['I [would not do]a that if I [were]v you.','Yo que usted no haría eso.'],['What [would]a you [do]v if you [were]v the boss?','¿Qué haría si fuera el jefe?']],
er:['If I would have money, I would buy a car.','If I had money, I would buy a car.','«Si tuviera» es if I had. Would va solo en el resultado.'],
x:`
c|If I ___ more money, I would buy a house. (have)|had|Condición imaginaria: pasado simple.
c|If she had time, she ___ help you. (condicional)|would;could;might;'d|El resultado lleva would.
c|If I ___ you, I would sleep more. (be)|were|Expresión fija: If I were you.
c|They would come if we ___ them. (call)|called;phoned|Condición imaginaria: pasado simple.
e|If he ___ the answer, he would tell us.|knew;would know;will know|If + pasado simple.
e|If I lived in the city, I ___ a car. (imaginario)|would not need;will not need;did not need|Resultado imaginario: would not + verbo base.
o|Si tuviera tiempo, estudiaría inglés.|If I had time, I would study English.|If + pasado, would + verbo base.
x|If I would be the boss, I would pay more.|Si yo fuera el jefe, pagaría más.|If I were the boss, I would pay more.;If I was the boss, I would pay more.|Would no va después de if.
x|If we had a car, we would went to the city.|Si tuviéramos carro, iríamos a la ciudad.|If we had a car, we would go to the city.|Después de would, verbo base.
t|Pase a condicional 2: If I have time, I will help you.|If I had time, I would help you.|Have pasa a had y will a would.
`,
r:['If + pasado simple, would + verbo base.','Imaginario o poco probable hoy.','If I were you, I would…'],
k:'condicional segundo 2 if would imaginario tuviera compraria haria si fuera second conditional were'});

LECCION({id:'pasiva',t:'Voz pasiva básica',
q:'Sirve cuando importa lo que se hizo y no quién lo hizo.',
f:[['Presente','s:Cosa=English|a:am / is / are=is|v:Participio=spoken|c:Complemento=here'],['Pasado','s:Cosa=The house|a:was / were=was|v:Participio=bought|c:Complemento=in 2020'],['Con autor','s:Cosa=The book|a:was / were=was|v:Participio=written|n:Por=by|c:Autor=Ana']],
d:[['Cosa','lo que recibe la acción pasa a ser el sujeto.'],['to be','da el tiempo: is, are en presente; was, were en pasado.'],['Participio','tercera forma: made, written, opened.'],['by','«por» quién. Solo si importa decirlo.']],
tb:[['The door [is]a [opened]v at eight.','The cars [were]a [made]v here.'],['The door [is not]a [opened]v at eight.','The cars [were not]a [made]v here.'],['[Is]a the door [opened]v at eight?','[Were]a the cars [made]v here?'],['Yes, it [is]a.','No, they [were not]a.']],
ej:[['English [is spoken]v here.','Aquí se habla inglés.'],['The email [was written]v yesterday.','El correo fue escrito ayer.'],['These phones [are made]v in Japan.','Estos teléfonos se fabrican en Japón.'],['The house [was bought]v by my brother.','La casa fue comprada por mi hermano.']],
er:['The book was wrote by Ana.','The book was written by Ana.','La pasiva usa el participio (tercera forma), no el pasado: write, wrote, written.'],
x:`
c|The car ___ bought last year. (be)|was|Singular y pasado: was.
c|These books are ___ every day. (read)|read|Read, read, read.
c|The keys were ___ by Luis. (find)|found|Participio de find: found.
c|Coffee ___ sold here every day. (be, presente)|is|Presente, no se cuenta: is.
e|The email was ___ by my boss.|written;wrote;writing|Participio: written.
e|The houses ___ made in 2020.|were;was;did|Plural y pasado: were.
o|El pan se prepara aquí.|The bread is made here.|Is + participio.
x|The money was took yesterday.|El dinero fue tomado ayer.|The money was taken yesterday.|Take, took, taken.
t|Pase a pasiva: Ana wrote the book.|The book was written by Ana.|El libro pasa a ser sujeto y Ana va con by.
t|Pase a pasiva, sin decir quién: People speak English here.|English is spoken here.;English is spoken here by people.|Presente: is + spoken.
`,
r:['Cosa + to be + participio (+ by autor).','is, are en presente; was, were en pasado.','Se usa cuando no importa quién lo hizo.'],
k:'pasiva voz pasiva fue hecho se hace by passive participio is made was written'});

LECCION({id:'relativos',t:'Who, which, that',
q:'Sirven para unir dos ideas y aclarar de quién o de qué se habla: «que», «quien».',
f:[['Persona','s:Persona=The man|n:Relativo=who|v:Verbo=works|c:Complemento=here'],['Cosa','s:Cosa=The car|n:Relativo=that|s:Sujeto=I|v:Verbo=bought']],
d:[['who','que, quien. Para personas.'],['which','que. Para cosas.'],['that','sirve para personas y cosas. Es lo más común al hablar.'],['Se puede omitir','si después viene otro sujeto: The car I bought is new.']],
tb:[['She is the woman [who]a works here.','This is the car [that]a I bought.'],['She is not the woman [who]a works here.','This is not the car [that]a I bought.'],['Is she the woman [who]a works here?','Is this the car [that]a you bought?'],['Yes, she is.','No, it is not.']],
ej:[['The man [who]a called is my boss.','El hombre que llamó es mi jefe.'],['The phone [that]a I bought is good.','El teléfono que compré es bueno.'],['I have a friend [who]a speaks English.','Tengo un amigo que habla inglés.'],['The house [which]a is on the corner is old.','La casa que está en la esquina es vieja.']],
er:['The man what works here is Luis.','The man who works here is Luis.','«Que» para unir no se traduce como what. Se usa who o that para personas, y which o that para cosas.'],
x:`
e|The woman ___ lives here is a teacher.|who;which;what|Persona: who.
e|The car ___ is in the city is expensive.|which;who;what|Cosa: which.
e|The people ___ work here are happy.|who;which;what|Personas: who.
c|I have a dog ___ sleeps every day. (que)|that;which;who|Se acepta that o which; también who si se le trata como de la familia.
c|She is the teacher ___ helped me. (que)|who;that|Persona: who o that.
o|El hombre que llamó es mi hermano.|The man who called is my brother.|Who une las dos ideas.
o|El libro que compré es viejo.|The book that I bought is old.|That + otro sujeto + verbo.
x|The phone who I need is expensive.|El teléfono que necesito es caro.|The phone that I need is expensive.;The phone which I need is expensive.;The phone I need is expensive.|Cosa: that o which.
x|The man who he called is my boss.|El hombre que llamó es mi jefe.|The man who called is my boss.;The man that called is my boss.|Who ya es el sujeto: no se repite he.
t|Una con who: I have a friend. She lives in the city.|I have a friend who lives in the city.|Who reemplaza a she.
`,
r:['Personas: who o that.','Cosas: which o that.','What no une oraciones con «que».'],
k:'relativos who which that que quien el que la que unir oraciones diferencia who which that'});

LECCION({id:'gerinf',t:'Gerundio e infinitivo',
q:'Sirve para saber si el segundo verbo va con ing (working) o con to (to work).',
f:[['Con to','s:Sujeto=I|v:Verbo 1=want|a:to + verbo=to buy|c:Complemento=a car'],['Con ing','s:Sujeto=I|v:Verbo 1=enjoy|a:verbo + ing=reading|c:Complemento=at night'],['Tras preposición','s:Sujeto=Thank you|n:Preposición=for|a:verbo + ing=helping|c:Complemento=me']],
d:[['to + verbo','después de want, need, decide, plan, hope, y para decir «para»: I work to live.'],['Verbo + ing','después de enjoy, finish, stop (dejar de), avoid.'],['Preposición + ing','siempre: for helping, without eating, after working.'],['Ambos','like, love, start, hate aceptan los dos.'],['Como sujeto','Reading is good: leer es bueno.']],
tb:[['I want [to go]a.','She enjoys [reading]a.'],['I do not want [to go]a.','She does not enjoy [reading]a.'],['Do you want [to go]a?','Does she enjoy [reading]a?'],['Yes, I do.','No, she does not.']],
ej:[['We need [to speak]a with you.','Necesitamos hablar con usted.'],['Luis finished [writing]a the email.','Luis terminó de escribir el correo.'],['Thank you for [coming]a.','Gracias por venir.'],['I went to the city [to buy]a a phone.','Fui a la ciudad para comprar un teléfono.']],
er:['Thank you for help me.','Thank you for helping me.','En español, tras preposición va infinitivo («por ayudarme»). En inglés va ing.'],
x:`
e|I want ___ English.|to study;studying;study|Want + to.
e|She enjoys ___ at home.|working;to work;work|Enjoy + ing.
e|He left without ___.|paying;to pay;pay|Preposición + ing.
c|I need ___ my boss. (call)|to call|Need + to.
c|They finished ___ at eight. (eat)|eating|Finish + ing.
c|Thank you for ___ me. (call)|calling|Preposición + ing.
o|Quiero comprar una casa.|I want to buy a house.|Want + to + verbo.
x|I went to the office for work.|Fui a la oficina para trabajar.|I went to the office to work.|«Para» + verbo se dice con to + verbo.
x|Ana enjoys to read.|A Ana le gusta mucho leer.|Ana enjoys reading.|Enjoy + ing.
t|Empiece con «Reading»: It is good to read.|Reading is good.|El verbo como sujeto va con ing.
`,
r:['want, need, decide + to.','enjoy, finish, stop, avoid + ing.','Preposición + ing: for helping.','«Para» + verbo = to + verbo.'],
k:'gerundio infinitivo ing to want to enjoy para cuando uso to o ing preposicion segundo verbo'});

LECCION({id:'usedto',t:'Used to',
q:'Sirve para hábitos o situaciones del pasado que ya no ocurren: «solía», «antes vivía».',
f:[['Afirmativa','s:Sujeto=I|a:Hábito pasado=used to|v:Verbo base=live|c:Complemento=here'],['Negativa','s:Sujeto=I|a:Hábito pasado=did not use to|v:Verbo base=live|c:Complemento=here'],['Pregunta','a:Ayudante=Did|s:Sujeto=you|a:Hábito pasado=use to|v:Verbo base=live|c:Complemento=here?']],
d:[['used to','igual para todas las personas.'],['use to','pierde la d después de did.'],['Verbo base','el hábito.'],['Solo en pasado','para hábitos de hoy se usa presente simple: I usually work here.']],
tb:[['She [used to]a work here.'],['She [did not use to]a work here. (didn’t)'],['[Did]a she [use to]a work here?'],['Yes, she [did]a.']],
ej:[['I [used to]a [drink]v coffee every day.','Antes tomaba café todos los días.'],['We [used to]a [live]v in the city.','Vivíamos en la ciudad.'],['Luis [did not use to]a [read]v.','Luis no solía leer.'],['[Did]a you [use to]a [work]v at night?','¿Antes trabajaba de noche?']],
er:['I use to work every day.','I usually work every day.','Used to solo habla del pasado. Para un hábito de hoy se dice usually con presente simple.'],
x:`
c|Ana ___ to live here. Now she lives in the city. (use)|used|Hábito pasado: used to.
c|I used to ___ at night. (work)|work|Verbo base.
c|Did you ___ to eat bread every day? (use)|use|Después de did pierde la d.
e|We ___ have a dog, but not now.|used to;use to;are used to|Situación pasada: used to.
e|He did not ___ drink coffee.|use to;used to;uses to|Después de did not: use to.
o|Mi hermano solía trabajar aquí.|My brother used to work here.|Used to + verbo base.
o|¿Solía usted vivir en la ciudad?|Did you use to live in the city?|Did + use to.
x|She used to working here.|Ella trabajaba aquí antes.|She used to work here.|Verbo base, sin ing.
t|Pase a negativa: They used to call me.|They did not use to call me.|Did not + use to.
t|Exprese con used to: I lived here, but I do not live here now. (solo la primera parte)|I used to live here.|Situación pasada que ya terminó.
`,
r:['used to + verbo base: antes sí, ahora no.','did not use to; Did you use to…?','Hábito de hoy: usually + presente simple.'],
k:'used to solia antes habito pasado ya no usually acostumbraba'});

LECCION({id:'conectores',t:'Conectores',
q:'Sirven para unir ideas: sumar, contrastar, dar razones y resultados.',
f:[['Entre dos ideas','s:Idea 1=I was tired,|n:Conector=so|s:Idea 2=I went home'],['Al inicio','n:Conector=Although|s:Idea 1=I was tired,|s:Idea 2=I went to work']],
d:[['and, but, or','y, pero, o.'],['because','porque. Le sigue sujeto + verbo. Because of va con sustantivo.'],['so','así que. Introduce el resultado.'],['although','aunque. No se combina con but.'],['however','sin embargo. Empieza otra oración y lleva coma.'],['before, after, while','antes de que, después de que, mientras.']],
tb:[['I went home [because]a I was tired.','I was tired, [so]a I went home.'],['I did not go [because]a I was tired.','I was tired, [so]a I did not go.'],['Did you go home [because]a you were tired?','Were you tired, [or]a were you busy?'],['Yes, I did.','I was tired.']],
ej:[['I like coffee, [but]a I do not drink it at night.','Me gusta el café, pero no lo tomo de noche.'],['She is happy [because]a she has a new job.','Ella está feliz porque tiene un trabajo nuevo.'],['[Although]a the house is old, it is expensive.','Aunque la casa es vieja, es cara.'],['The car is good. [However]a, it is expensive.','El carro es bueno. Sin embargo, es caro.']],
er:['Although I was tired, but I worked.','Although I was tired, I worked.','Basta un conector: although o but, nunca los dos.'],
x:`
e|I am tired ___ I worked at night. (porque)|because;so;but|Da la razón: because.
e|I had no money, ___ I did not buy the book. (así que)|so;because;although|Da el resultado: so.
e|___ he was tired, he went to work.|Although;However;But|Aunque: although.
e|The phone is good. ___, it is expensive.|However;Although;Because|Empieza otra oración con coma: however.
c|I like the house, ___ it is very expensive. (contraste)|but;yet;although;though|Contraste: but.
c|Do you want coffee ___ water? (una de las dos)|or|Alternativa: or.
o|Trabajo porque necesito dinero.|I work because I need money.|Because + sujeto + verbo.
o|Ella estaba cansada, así que durmió.|She was tired, so she slept.|So + resultado.
x|Although it is small, but the house is expensive.|Aunque es pequeña, la casa es cara.|Although it is small, the house is expensive.;It is small, but the house is expensive.|Although y but no van juntos.
t|Una con because (empiece con «I am happy»): I have a new job. I am happy.|I am happy because I have a new job.|La razón va después de because.
`,
r:['because = razón; so = resultado.','but = pero; although = aunque (nunca juntos).','however empieza otra oración y lleva coma.'],
k:'conectores and but or because so although however porque pero aunque sin embargo asi que mientras unir ideas'});
