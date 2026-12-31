/* Contenido del nivel 1. Formato explicado en README.md */
NIVEL(1,'Base','Armar oraciones simples y decir qué es, qué hay y qué tengo');

LECCION({id:'orden',t:'Orden de la oración',
q:'Sirve para armar cualquier oración: en inglés el orden casi no cambia y el sujeto siempre se dice.',
f:[['Afirmativa','s:Sujeto=I|v:Verbo=eat|c:Complemento=an apple']],
d:[['Sujeto','quién hace la acción. No se omite nunca, aunque en español sí.'],['Verbo','la acción o el estado. Va justo después del sujeto.'],['Complemento','el resto de la idea: qué, dónde y cuándo. El tiempo suele ir al final.']],
tb:[['[I]s [work]v today.','[Ana]s [works]v here.'],['I [do not]a work today.','Ana [does not]a work here.'],['[Do]a you work today?','[Does]a Ana work here?'],['Yes, I [do]a.','No, she [does not]a.']],
nt:'La negación y la pregunta se estudian paso a paso en el nivel 2. Aquí basta con reconocer el orden.',
ej:[['[I]s [drink]v coffee every day.','Yo tomo café todos los días.'],['[Ana]s [lives]v in the city.','Ana vive en la ciudad.'],['[It]s [is]v important.','Es importante.'],['[My brother]s [reads]v a book.','Mi hermano lee un libro.']],
er:['Is a big house.','It is a big house.','En español decimos «Es una casa grande» sin sujeto. En inglés el sujeto es obligatorio: para cosas se usa it.'],
x:`
o|Yo como una manzana.|I eat an apple.|Sujeto + verbo + complemento.
o|Ana lee un libro hoy.|Ana reads a book today.|El tiempo (today) va al final o al inicio, nunca en medio.
o|Luis vive en la ciudad.|Luis lives in the city.|Primero quién, luego la acción, luego el lugar.
e|¿Cuál oración está en el orden correcto?|I drink coffee every day.;I coffee drink every day.;Drink I coffee every day.|El verbo va justo después del sujeto y antes de lo que se toma.
e|___ is a big house. (Es una casa grande.)|It;Is;No falta nada|Hace falta un sujeto. Para una cosa es it.
c|___ works in the office. (ella)|She|El sujeto «ella» es she.
c|I ___ coffee every day. (drink, presente)|drink|Con I el verbo queda igual.
x|Is important.|Es importante.|It is important.;This is important.;That is important.|Falta el sujeto. En inglés no puede empezar con el verbo.
x|I eat every day an apple.|Como una manzana todos los días.|I eat an apple every day.|El tiempo no se pone entre el verbo y lo que se come.
t|Cambie «Ana» por el pronombre que le corresponde: Ana lives here.|She lives here.|Ana es una mujer: she.
`,
r:['Sujeto + verbo + complemento, siempre en ese orden.','El sujeto nunca se omite: It is important.','El tiempo va al final o al inicio de la oración.'],
k:'orden oracion estructura sujeto verbo complemento armar frase construir omitir sujeto'});

LECCION({id:'pronombres',t:'Pronombres personales',
q:'Sirven para decir quién hace la acción sin repetir el nombre.',
f:[['Con pronombre','s:Pronombre=She|v:Verbo=works|c:Complemento=here']],
d:[['I','yo. Siempre con mayúscula.'],['you','tú, usted, vos o ustedes. Es la misma palabra.'],['he / she / it','él / ella / una cosa, animal, lugar o idea.'],['we / they','nosotros / ellos, ellas y también las cosas en plural.']],
tb:[['[He]s is my boss.','[They]s are here.'],['[He]s is not my boss.','[They]s are not here.'],['Is [he]s your boss?','Are [they]s here?'],['Yes, [he]s is.','No, [they]s are not.']],
ej:[['[She]s is my friend.','Ella es mi amiga.'],['[It]s is a new car.','Es un carro nuevo.'],['[We]s work every day.','Nosotros trabajamos todos los días.'],['[They]s are my books.','Son mis libros.']],
er:['The car is new. He is expensive.','The car is new. It is expensive.','En español «carro» es masculino, pero en inglés las cosas no tienen género: siempre it.'],
x:`
e|Luis is tired. ___ is at home.|He;She;It|Luis es un hombre: he.
e|The door is old. ___ is big.|It;She;He|Una puerta es una cosa: it, aunque en español sea femenina.
e|Ana and I work here. ___ are friends.|We;They;She|«Ana y yo» equivale a nosotros: we.
c|Ana and Luis live here. ___ are happy.|They|Dos personas de las que hablamos: they.
c|My phone is new. ___ is expensive.|It|Un teléfono es una cosa: it.
c|___ am tired. (yo)|I|El único sujeto que va con am es I.
o|Ellos trabajan en la ciudad.|They work in the city.|They es el sujeto y va primero.
x|The books are new. It are expensive.|Los libros son nuevos. Son caros.|The books are new. They are expensive.|Los libros son varios: they, también para cosas.
x|The house is big. She is old.|La casa es grande. Es vieja.|The house is big. It is old.|Una casa es una cosa: it.
t|Cambie «My brother» por un pronombre: My brother lives here.|He lives here.|Mi hermano es un hombre: he.
`,
r:['I, you, he, she, it, we, you, they.','Para cosas: it si es una, they si son varias.','You sirve para tú, usted y ustedes.'],
k:'pronombre pronombres personales i you he she it we they yo tu usted el ella nosotros ellos sujeto genero cosas'});

LECCION({id:'tobe',t:'Verbo to be: am, is, are',
q:'Sirve para decir qué es algo, cómo está o dónde está. Reúne «ser» y «estar» en un solo verbo.',
f:[['Afirmativa','s:Sujeto=She|v:am / is / are=is|c:Complemento=tired'],['Negativa','s:Sujeto=She|v:am / is / are=is|n:Negación=not|c:Complemento=tired'],['Pregunta','v:Am / Is / Are=Is|s:Sujeto=she|c:Complemento=tired?']],
d:[['am','solo con I.'],['is','con he, she, it o una sola persona o cosa.'],['are','con you, we, they o varias personas o cosas.'],['not','niega. Va después de am, is o are.']],
tb:[['I [am]v busy.','She [is]v busy.','They [are]v busy.'],['I [am not]v busy.','She [is not]v busy. (isn’t)','They [are not]v busy. (aren’t)'],['[Am]v I busy?','[Is]v she busy?','[Are]v they busy?'],['Yes, I [am]v.','No, she [is not]v.','Yes, they [are]v.']],
ej:[['I [am]v happy today.','Estoy feliz hoy.'],['Ana [is]v my boss.','Ana es mi jefa.'],['The keys [are not]v here.','Las llaves no están aquí.'],['[Are]v you tired?','¿Está cansado?']],
er:['I have 30 years.','I am 30 years old.','La edad no se «tiene», se «es». Se dice con to be: I am 30, o I am 30 years old.'],
x:`
c|She ___ my friend. (be, presente)|is|Con she se usa is.
c|We ___ in the office now. (be)|are|Con we se usa are.
c|I ___ tired now. (be)|am|Con I se usa am.
e|___ Luis busy?|Is;Are;Am|Luis es una sola persona: is.
e|The books ___ on the table.|are;is;am|Son varios libros: are.
o|¿Está usted feliz?|Are you happy?|En la pregunta, are pasa antes del sujeto.
o|Ellos no están aquí.|They are not here.|Not va después de are.
x|I have 25 years old.|Tengo 25 años.|I am 25 years old.;I am 25.|La edad se dice con to be.
t|Pase a negativa: Ana is happy.|Ana is not happy.;She is not happy.|Se agrega not después de is.
t|Pase a pregunta: They are at home.|Are they at home?|Are pasa al inicio.
`,
r:['I am, he/she/it is, you/we/they are.','Negativa: + not. She is not here.','Pregunta: el verbo pasa al inicio. Is she here?','La edad va con to be: I am 30.'],
k:'to be am is are ser estar verbo edad anos tengo isnt arent soy estoy es son'});

LECCION({id:'articulos',t:'Artículos: a, an, the',
q:'Sirven para decir si hablo de «uno cualquiera» (a, an) o de «ese que ya conocemos» (the).',
f:[['Uno cualquiera','c:Artículo=a|v:Sustantivo en singular=car'],['Uno conocido','c:Artículo=the|v:Sustantivo singular o plural=car']],
d:[['a','un, una. Antes de sonido de consonante: a car.'],['an','un, una. Antes de sonido de vocal: an apple, an hour (la h no suena).'],['the','el, la, los, las. Algo concreto que ambos conocen.'],['Sin artículo','cuando hablo en general: I like coffee.']],
tb:[['It is [a]a new car.','It is [an]a old car.','It is [the]a car I want.'],['It is not [a]a new car.','It is not [an]a old car.','It is not [the]a car I want.'],['Is it [a]a new car?','Is it [an]a old car?','Is it [the]a car you want?'],['Yes, it is.','No, it is not.']],
ej:[['I need [a]a phone.','Necesito un teléfono. (cualquiera)'],['She eats [an]a apple every day.','Ella come una manzana todos los días.'],['[The]a door is open.','La puerta está abierta. (esta puerta)'],['I like coffee.','Me gusta el café. (en general, sin artículo)']],
er:['She is teacher.','She is a teacher.','En español no ponemos artículo en las profesiones. En inglés, en singular, siempre: a teacher.'],
x:`
e|She has ___ apple.|an;a;any|Apple empieza con sonido de vocal: an.
e|It is ___ new house.|a;an;two|New empieza con sonido de consonante: a.
e|I work ___ hour every day.|an;a;any|La h de hour no suena: empieza con sonido de vocal.
c|I have a dog. ___ dog is old. (el que ya mencioné)|The|Ya sabemos de cuál perro se habla: the.
c|He is ___ old man. (un)|an|Old empieza con vocal: an.
c|Ana is ___ teacher. (una)|a|Las profesiones en singular llevan a o an.
o|La puerta está abierta.|The door is open.|The, porque es una puerta conocida.
x|My brother is teacher.|Mi hermano es maestro.|My brother is a teacher.|Falta el artículo a antes de la profesión.
x|I like the coffee.|Me gusta el café (en general).|I like coffee.;I love coffee.|En general, sin artículo. Con the sería un café concreto.
t|Cambie «big» por «old» y ajuste el artículo: It is a big city.|It is an old city.|A pasa a an porque old empieza con vocal.
`,
r:['a + consonante, an + vocal (cuenta el sonido).','the = el que ambos conocemos.','En general, sin artículo: I like coffee.','Profesiones con a o an: She is a teacher.'],
k:'articulo articulos a an the un una el la los las cuando uso diferencia profesion general vocal'});

LECCION({id:'plurales',t:'Plurales',
q:'Sirven para hablar de más de uno. En inglés solo cambia el sustantivo; el adjetivo queda igual.',
f:[['Regla general','c:Sustantivo=book|n:+ s=s'],['Termina en s, x, ch, sh','c:Sustantivo=box|n:+ es=es'],['Consonante + y','c:Sustantivo sin y=cit|n:+ ies=ies']],
d:[['+ s','la mayoría: car, cars.'],['+ es','después de s, x, ch, sh: box, boxes.'],['+ ies','consonante + y: city, cities. Si es vocal + y, solo s: key, keys.'],['Irregulares','man, men · woman, women · child, children · person, people.']],
tb:[['The [boxes]v are here.','The [children]v are happy.'],['The [boxes]v are not here.','The [children]v are not happy.'],['Are the [boxes]v here?','Are the [children]v happy?'],['Yes, they are.','No, they are not.']],
ej:[['I have two [keys]v.','Tengo dos llaves.'],['The [cities]v are big.','Las ciudades son grandes.'],['Three [women]v work here.','Tres mujeres trabajan aquí.'],['The new [cars]v are expensive.','Los carros nuevos son caros.']],
er:['I have two news cars.','I have two new cars.','El adjetivo nunca lleva s en inglés: new sirve para nuevo, nueva, nuevos y nuevas.'],
x:`
c|I need two ___. (box)|boxes|Termina en x: se agrega es.
c|The ___ are open. (door)|doors|Regla general: + s.
c|Three ___ live here. (child)|children|Es irregular: child, children.
c|I like big ___. (city)|cities|Consonante + y cambia a ies.
e|Two ___ work in the office.|women;womans;womens|Es irregular: woman, women.
e|The ___ are on the table.|keys;keies;key|Vocal + y: solo se agrega s.
o|Tengo tres libros nuevos.|I have three new books.|El adjetivo va antes del sustantivo y no cambia.
x|The peoples are happy.|La gente está feliz.|The people are happy.;People are happy.|People ya es plural.
x|I have two olds phones.|Tengo dos teléfonos viejos.|I have two old phones.|El adjetivo no lleva plural.
t|Pase a plural: The man is here.|The men are here.|Man cambia a men y el verbo a are.
`,
r:['+ s; + es tras s, x, ch, sh; y pasa a ies tras consonante.','Irregulares: men, women, children, people.','El adjetivo no cambia y va antes: two new cars.'],
k:'plural plurales s es ies irregular men women children people adjetivo varios'});

LECCION({id:'demostrativos',t:'This, that, these, those',
q:'Sirven para señalar: cerca o lejos, uno o varios.',
f:[['Uno','s:This / That=This|v:is=is|c:Complemento=my key'],['Varios','s:These / Those=These|v:are=are|c:Complemento=my keys']],
d:[['this','este, esta, esto. Uno, cerca.'],['that','ese, esa, aquel, eso. Uno, lejos.'],['these','estos, estas. Varios, cerca.'],['those','esos, esas, aquellos. Varios, lejos.']],
tb:[['[This]a is my phone.','[Those]a are my books.'],['[This]a is not my phone.','[Those]a are not my books.'],['Is [this]a your phone?','Are [those]a your books?'],['Yes, it is.','No, they are not.']],
ej:[['[This]a is my house.','Esta es mi casa. (cerca)'],['[That]a car is expensive.','Ese carro es caro. (lejos)'],['[These]a apples are good.','Estas manzanas son buenas. (cerca)'],['[Those]a people are my friends.','Esas personas son mis amigos. (lejos)']],
er:['This books are new.','These books are new.','This es solo para uno. Con un sustantivo plural se usa these (cerca) o those (lejos).'],
x:`
e|___ is my key. (una, cerca)|This;These;Those|Una cosa cerca: this.
e|___ houses are old. (varias, lejos)|Those;These;That|Varias y lejos: those.
e|___ apples are good. (varias, cerca)|These;This;Those|Varias y cerca: these.
c|___ car is expensive. (ese, uno, lejos)|That|Uno y lejos: that.
c|These ___ my friends. (be, presente)|are|These es plural: are.
o|Este es mi teléfono nuevo.|This is my new phone.|This para uno cerca, y el adjetivo antes del sustantivo.
o|¿Son esos sus libros?|Are those your books?|En la pregunta, are va primero.
x|This keys are old.|Estas llaves son viejas.|These keys are old.|Keys es plural: these.
t|Pase a plural: This box is big.|These boxes are big.|This pasa a these, box a boxes, is a are.
t|Pase a plural: That man is my friend.|Those men are my friends.|That pasa a those, y friend también va en plural.
`,
r:['Cerca: this (uno), these (varios).','Lejos: that (uno), those (varios).','La respuesta corta usa it o they: Yes, it is.'],
k:'this that these those este esta esto ese esa eso estos esos aquel demostrativo cerca lejos'});

LECCION({id:'thereis',t:'There is, there are',
q:'Sirven para decir «hay»: que algo existe o está en un lugar.',
f:[['Hay uno','v:There is=There is|c:Uno=a car|c:Lugar=here'],['Hay varios','v:There are=There are|c:Varios=two cars|c:Lugar=here'],['Pregunta','v:Is / Are there=Are there|c:Qué=two cars|c:Lugar=here?']],
d:[['there is','hay, para uno o para lo que no se cuenta (water, coffee, money).'],['there are','hay, para varios.'],['not','niega: there is not (isn’t), there are not (aren’t).'],['any','suele acompañar la negación y la pregunta en plural.']],
tb:[['[There is]v a key on the table.','[There are]v two doors.'],['[There is not]v a key on the table.','[There are not]v two doors.'],['[Is there]v a key on the table?','[Are there]v two doors?'],['Yes, there [is]v.','No, there [are not]v.']],
ej:[['[There is]v a dog in the house.','Hay un perro en la casa.'],['[There are]v ten people here.','Hay diez personas aquí.'],['[There is not]v any water.','No hay agua.'],['[Are there]v any questions?','¿Hay preguntas?']],
er:['Have two cars in the house.','There are two cars in the house.','«Hay» no se dice con have. Have es tener; para existir se usa there is o there are.'],
x:`
e|___ a phone on the table.|There is;There are;Have|Un teléfono: there is.
e|___ three books here.|There are;There is;They are|Tres libros: there are.
c|There ___ water in the box. (be, presente)|is|El agua no se cuenta: is.
c|___ there any keys on the table? (be, presente)|Are|Keys es plural: are.
o|Hay dos hombres en la oficina.|There are two men in the office.;In the office there are two men.|Men es plural: there are.
o|¿Hay un carro aquí?|Is there a car here?|En la pregunta, is va antes de there.
x|Have a good school in the city.|Hay una buena escuela en la ciudad.|There is a good school in the city.;The city has a good school.|«Hay» es there is, no have.
x|There is five people here.|Hay cinco personas aquí.|There are five people here.|People es plural: there are.
t|Pase a pregunta: There is a dog in the house.|Is there a dog in the house?|Is pasa antes de there.
t|Pase a negativa: There are two doors.|There are not two doors.|Se agrega not después de are.
`,
r:['there is + uno o algo que no se cuenta.','there are + varios.','Pregunta: Is there…? Are there…?','«Hay» nunca es have.'],
k:'there is there are hay existe existir haber cuantos'});

LECCION({id:'posesivos',t:'Posesivos: my, your, ’s',
q:'Sirven para decir de quién es algo.',
f:[['Con posesivo','a:Posesivo=my|c:Cosa=car'],['Con nombre','s:Dueño + ’s=Ana’s|c:Cosa=car']],
d:[['my / your','mi, mis / tu, tus, su, sus (de usted o ustedes).'],['his / her / its','su, sus: de él / de ella / de una cosa.'],['our / their','nuestro, nuestra / su, sus de ellos.'],['’s','«de» + persona, con el dueño primero: Ana’s house. Si el dueño es plural con s, solo el apóstrofo: my friends’ house.']],
tb:[['This is [her]a car.','This is [Ana’s]s car.'],['This is not [her]a car.','This is not [Ana’s]s car.'],['Is this [her]a car?','Is this [Ana’s]s car?'],['Yes, it is.','No, it is not.']],
ej:[['[My]a boss is busy.','Mi jefe está ocupado.'],['Luis loves [his]a job.','A Luis le encanta su trabajo.'],['[Their]a house is small.','La casa de ellos es pequeña.'],['[My brother’s]s phone is new.','El teléfono de mi hermano es nuevo.']],
er:['The car of Ana is new.','Ana’s car is new.','Con personas el dueño va primero, con ’s. Es el orden contrario al español.'],
x:`
e|Ana loves ___ job. (el trabajo de Ana)|her;his;your|El dueño es Ana, una mujer: her.
e|Luis is in ___ car. (el carro de Luis)|his;her;their|El dueño es un hombre: his.
e|The dog is in ___ box. (la caja del perro)|its;it’s;it|Its es posesivo. It’s significa «it is».
c|We love ___ house. (nuestra)|our|Nuestra: our.
c|Ana and Luis are in ___ office. (de ellos)|their|De ellos: their.
o|El carro de Ana es viejo.|Ana's car is old.|Primero la dueña con ’s, después la cosa.
o|Este es el libro de mi hermano.|This is my brother's book.|Dueño + ’s + cosa.
x|The house of Luis is big.|La casa de Luis es grande.|Luis's house is big.;Luis' house is big.|El dueño va primero. Se acepta Luis’s o Luis’.
x|Ana and his brother are here.|Ana y su hermano (de ella) están aquí.|Ana and her brother are here.|Se mira al dueño, que es Ana: her.
t|Use un posesivo en lugar de «Ana’s»: Ana’s phone is new.|Her phone is new.|De Ana: her.
`,
r:['my, your, his, her, its, our, their. No cambian en plural.','Se elige por el dueño, no por la cosa: his car, her car.','Persona + ’s + cosa: Ana’s house.','its = su; it’s = it is.'],
k:'posesivo posesivos my your his her its our their mi tu su nuestro de quien apostrofo s sajon dueno its it’s'});

LECCION({id:'have',t:'Have, has',
q:'Sirve para decir lo que alguien tiene.',
f:[['Afirmativa','s:Sujeto=She|v:have / has=has|c:Complemento=a car'],['Negativa','s:Sujeto=She|a:do / does=does|n:Negación=not|v:have=have|c:Complemento=a car'],['Pregunta','a:Do / Does=Does|s:Sujeto=she|v:have=have|c:Complemento=a car?']],
d:[['have','con I, you, we, they.'],['has','con he, she, it, solo en afirmativa.'],['do / does','ayudante para negar y preguntar. Con ellos el verbo vuelve a have.']],
tb:[['I [have]v a dog.','He [has]v a dog.'],['I [do not]a have a dog. (don’t)','He [does not]a have a dog. (doesn’t)'],['[Do]a you have a dog?','[Does]a he have a dog?'],['Yes, I [do]a.','No, he [does not]a.']],
ej:[['We [have]v a new house.','Tenemos una casa nueva.'],['Ana [has]v two brothers.','Ana tiene dos hermanos.'],['I [do not have]v time today.','No tengo tiempo hoy.'],['[Does]a Luis [have]v a job?','¿Luis tiene trabajo?']],
er:['She not has a car.','She does not have a car.','No basta con poner not. Hace falta do o does, y el verbo vuelve a have.'],
x:`
c|Luis ___ a new phone. (have, presente)|has|Con él, en afirmativa: has.
c|They ___ two cars. (have, presente)|have|Con they: have.
c|Does Ana ___ a dog? (have)|have|Después de does el verbo va en su forma base.
e|My house ___ three doors.|has;have;is|Una casa equivale a it: has.
e|We ___ have time.|do not;does not;are not|Con we el ayudante es do.
o|Yo tengo un trabajo nuevo.|I have a new job.|El adjetivo new va antes de job.
o|¿Tiene usted dinero?|Do you have money?|Do + sujeto + have.
x|He have a big house.|Él tiene una casa grande.|He has a big house.|Con he: has.
x|I not have a car.|No tengo carro.|I do not have a car.;I have no car.|Falta el ayudante do.
t|Pase a negativa: She has a key.|She does not have a key.;She has no key.|Does not + have (ya no has).
`,
r:['I, you, we, they have; he, she, it has.','Negativa: do not have, does not have.','Pregunta: Do you have…? Does she have…?'],
k:'have has tener tengo tiene poseer dont have doesnt have'});

LECCION({id:'can',t:'Can, can’t',
q:'Sirve para decir lo que alguien puede o sabe hacer, y para pedir algo con sencillez.',
f:[['Afirmativa','s:Sujeto=She|a:Ayudante=can|v:Verbo base=speak|c:Complemento=English'],['Negativa','s:Sujeto=She|a:Ayudante=cannot|v:Verbo base=speak|c:Complemento=English'],['Pregunta','a:Ayudante=Can|s:Sujeto=she|v:Verbo base=speak|c:Complemento=English?']],
d:[['can','poder o saber hacer. Es igual para todas las personas.'],['cannot','la negación, en una sola palabra. En el habla: can’t.'],['Verbo base','el verbo sin to y sin s.']],
tb:[['I [can]a read this.','She [can]a read this.'],['I [cannot]a read this. (can’t)','She [cannot]a read this. (can’t)'],['[Can]a you read this?','[Can]a she read this?'],['Yes, I [can]a.','No, she [cannot]a.']],
ej:[['I [can]a [speak]v English.','Sé hablar inglés.'],['Luis [can]a [work]v today.','Luis puede trabajar hoy.'],['We [cannot]a [open]v the door.','No podemos abrir la puerta.'],['[Can]a you [help]v me?','¿Me puede ayudar?']],
er:['She can to speak English.','She can speak English.','Después de can el verbo va solo: sin to y sin s.'],
x:`
e|Ana can ___ English.|speak;speaks;to speak|Después de can, verbo base.
e|___ you open the door?|Can;Do can;Are can|Can ya es el ayudante: pasa solo al inicio.
c|I ___ work today. No tengo tiempo. (can, negativa)|cannot|Cannot o can’t.
c|He can ___ two books in a day. (read)|read|Verbo base, sin s.
o|¿Puede usted ayudar a Ana?|Can you help Ana?|Can + sujeto + verbo.
o|Ella no puede venir hoy.|She cannot come today.|Cannot + verbo base.
x|Luis can works tomorrow.|Luis puede trabajar mañana.|Luis can work tomorrow.|Después de can no hay s.
x|I can to see the house.|Puedo ver la casa.|I can see the house.|Después de can no va to.
t|Pase a negativa: They can come today.|They cannot come today.|Can pasa a cannot o can’t.
t|Pase a pregunta: She can read this.|Can she read this?|Can pasa al inicio.
`,
r:['can + verbo base, igual para todos.','Negativa: cannot o can’t.','Pregunta: Can you…?','Nunca «can to» ni «can works».'],
k:'can cant cannot poder puedo saber habilidad permiso modal pedir'});
