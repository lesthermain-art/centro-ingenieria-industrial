/* Examen de nivel: 5 variantes. En cada una, por nivel (A1, A2, B1, B2): 4 de elegir (g), 2 de escribir (w), 1 lectura con 2 preguntas (L) y 2 de escucha (E).
   g|oración|correcta;malas|tema   w|instrucción|respuestas|tema   L|texto|pregunta|opciones|pregunta|opciones   E|lo que se oye|pregunta|opciones
   La primera opción siempre es la correcta; la app las mezcla. Tema: id de una lección o un nombre. */
const BANDAS=['A1','A2','B1','B2'];
const EXN=[`
#A1
g|My brother ___ a teacher.|is;are;am;be|tobe
g|___ you like coffee?|Do;Does;Are;Is|dodoes
g|There ___ three books on the table.|are;is;have;has|thereis
g|This is Ana. ___ house is very big.|Her;His;She;Hers|posesivos
w|She ___ in an office every day. (work, presente)|works|presente
w|Escriba en negativa: I have a car.|I do not have a car.;I have no car.;I have not got a car.|have
L|My name is Carlos. I am from Peru, but I live in Guatemala with my wife and two children. I work in a hospital. I start work at seven in the morning and finish at three. In the afternoon, I play football with my children.|Where does Carlos live now?|In Guatemala;In Peru;In a hospital|What does he do in the afternoon?|He plays with his children;He starts work;He visits the hospital
E|Hello. My name is Laura. I have one brother and two sisters.|How many sisters does Laura have?|Two;One;Three
E|The bank opens at nine and closes at four.|What time does the bank close?|At four;At nine;At five
#A2
g|We ___ to the city last weekend.|went;go;goed;have gone|pasadoirr
g|This bag is ___ than that one.|cheaper;more cheap;cheapest;cheap|comparativos
g|How ___ milk do we need?|much;many;few;long|cantidad
g|You look ill. You ___ see a doctor.|should;should to;ought;are|modales
w|Look! The children ___ in the garden now. (play)|are playing|continuo
w|Escriba en pregunta: She bought a new phone.|Did she buy a new phone?|did
L|Dear guests, breakfast is from 6:30 to 10:00 in the restaurant on the first floor. The swimming pool is closed this week because we are cleaning it. You can use the pool at the Hotel Sol, across the street, for free. Please show them your room key.|Why can't guests swim at this hotel?|The pool is being cleaned;The pool is only for groups;The pool is too expensive|What do guests need at the Hotel Sol?|Their room key;Some money;A breakfast ticket
E|I usually take the bus to work, but yesterday I went by car because it was raining.|How did the speaker go to work yesterday?|By car;By bus;On foot
E|Don't buy bread. We have a lot at home. But we need eggs and some milk.|What does the speaker want?|Eggs and milk;Bread and milk;Bread and eggs
#B1
g|I ___ Ana since 2015.|have known;know;knew;am knowing|forsince
g|If I ___ the answer, I would tell you.|knew;know;would know;have known|cond2
g|The woman ___ car was stolen called the police.|whose;who;which;that|Relativo whose
g|When we got to the station, the train ___, so we took a taxi.|had already left;has already left;already leaves;would already leave|Pasado perfecto
w|This bridge ___ in 1990. (build, en pasiva)|was built|pasiva
w|Thank you for ___ me yesterday. (help)|helping|gerinf
L|When Marta lost her job at the bank, she was worried about money, but she had always wanted to bake. She started selling cakes to her neighbours at weekends. At first she made almost nothing. Then a customer posted a photo of one of her cakes online, and orders began to arrive from all over the city. Today she has three employees, although she still decorates every cake herself because, she says, that is the part she enjoys most.|What changed Marta's business?|A photo that a customer shared;A loan from the bank;A new employee|Why does Marta decorate the cakes herself?|She likes doing it;Her employees don't know how;It is cheaper
E|I was going to call you last night, but my phone died and I couldn't find my charger until this morning.|Why didn't the speaker call last night?|The phone had no battery;The phone was stolen;The speaker forgot
E|The meeting has been moved from Tuesday to Thursday, but it will still start at ten o'clock in the main office.|What is different about the meeting?|The day;The time;The place
#B2
g|If I had studied medicine, I ___ a doctor now.|would be;will be;had been;would have|Condicional mixto
g|The lights are off and the car isn't here. They must ___ out.|have gone;had gone;going;gone|Deducción en pasado
g|By this time next year, she ___ her degree.|will have finished;will finishing;has finished;would have finished|Futuro perfecto
g|___ the heavy traffic, we arrived on time.|Despite;Although;However;Even though|Despite y although
w|I'm sorry now that I spent so much. I wish I ___ so much money. (not spend)|had not spent|Wish con pasado perfecto
w|Escriba en pasiva: They are repairing the road.|The road is being repaired.;The road is being repaired by them.|Pasiva avanzada
L|Working from home was once seen as a privilege, but many companies now question whether it delivers what it promised. Studies often report that individual output remains stable, or even rises, when people avoid commuting. What tends to suffer is less visible: informal conversations through which new staff learn how things are really done. Some managers have responded by demanding a full return to the office. A more sensible approach, arguably, is to decide which tasks genuinely benefit from people being in the same room, and to stop treating presence as proof of effort.|According to the text, what is the main cost of remote work?|New employees learn less from informal contact;Individuals produce much less;Commuting becomes more expensive|What does the writer think of a full return to the office?|It is not the best solution;It is long overdue;It proves people work hard
E|I wouldn't say the film was bad. It's just that, after everything I'd read about it, I was expecting something far more original.|What does the speaker think of the film?|It was disappointing;It was excellent;It was the worst film ever
E|Had I known the shop closed early on Fridays, I wouldn't have driven all the way across town.|What happened?|The speaker arrived and the shop was closed;The speaker decided not to go;The speaker got there just in time
`,`
#A1
g|They ___ from Mexico.|are;is;am;be|tobe
g|She ___ TV in the morning.|doesn't watch;don't watch;not watch;isn't watch|dodoes
g|I have ___ orange and two apples.|an;a;some;any|articulos
g|That is Luis. I work with ___.|him;he;his;her|objeto
w|My sister ___ two dogs. (have, presente)|has|have
w|Escriba en pregunta: They live in the city.|Do they live in the city?|dodoes
L|Hi Tom, I am at the supermarket. I have the bread and the fish, but there is no cheese here. Can you buy cheese at the small shop near your office? We eat at eight. Thank you! Emma|What does Emma need Tom to buy?|Cheese;Bread;Fish|Where is Emma?|At the supermarket;At the office;At home
E|My birthday is in June, and my mother's birthday is in July.|When is the speaker's birthday?|In June;In July;In January
E|The coffee is three dollars and the sandwich is five dollars.|How much is the sandwich?|Five dollars;Three dollars;Eight dollars
#A2
g|I ___ TV when you called me.|was watching;have watched;am watching;watch|pasadocont
g|This is ___ hotel in the city.|the most expensive;the more expensive;most expensive;the expensivest|superlativos
g|There isn't ___ water in the bottle.|any;some;many;no|cantidad
g|If it rains tomorrow, we ___ at home.|will stay;would stay;stayed;staying|cond1
w|I ___ my keys yesterday, but I found them today. (lose)|lost|pasadoirr
w|Escriba en negativa: He went to the party.|He did not go to the party.|did
L|Sara wanted to visit her grandmother on Saturday, but there were no buses because of the snow. She phoned her and they talked for an hour. On Sunday the weather was better, so her father drove her there. Her grandmother made soup, and they looked at old photos together.|Why didn't Sara go on Saturday?|There were no buses;She was ill;Her grandmother was away|How did she travel on Sunday?|By car;By bus;By train
E|I'm going to visit my cousin in Canada next month. I have the ticket, but I don't have a visa yet.|What does the speaker still need?|A visa;A ticket;A cousin's address
E|Turn left at the church, and the museum is on your right, opposite the park.|What is opposite the museum?|The park;The church;The station
#B1
g|She ___ in this company for ten years, and she still loves it.|has worked;works;worked;is working|forsince
g|He told me that he ___ tired.|was;is being;be;has|Estilo indirecto
g|I'm not used to ___ up so early.|getting;get;got;gets|Be used to + ing
g|If you had asked me, I ___ you yesterday.|would have helped;would help;had helped;will help|Condicional 3
w|If I ___ more time, I would learn to cook. (have)|had|cond2
w|My parents ___ live in a village, but now they live in the city. (hábito o situación pasada, dos palabras)|used to|usedto
L|Our town library almost closed last year. The council said that few people borrowed books any more and that the building was too expensive to heat. A group of students disagreed. Instead of only complaining, they asked visitors what they needed. Many answered that they wanted a quiet place to study and help with computers. The students offered to give free computer classes twice a week, and the number of visitors doubled in six months. The council has now promised to keep the library open for at least five more years.|Why did the council want to close the library?|It cost too much and was little used;The building was dangerous;The students wanted a new one|What did the students do first?|They found out what visitors needed;They bought new books;They painted the building
E|The flight to Madrid has been delayed for two hours because of bad weather. Passengers should wait near gate twelve.|What should passengers do?|Wait near gate twelve;Go to another airport;Come back tomorrow
E|I've been learning the piano for three years, but I've never played in front of other people.|What is true about the speaker?|The speaker has not performed in public;The speaker has just started learning;The speaker stopped playing three years ago
#B2
g|You ___ have bought milk. We already had plenty.|needn't;haven't to;don't need;mustn't|Needn't have
g|I ___ for two hours when the bus finally came.|had been waiting;have been waiting;am waiting;was waited|Pasado perfecto continuo
g|She speaks English as if she ___ a native speaker, but she isn't.|were;is being;be;will be|As if + pasado
g|The new hospital is expected ___ next spring.|to be opened;being opened;to open it;opening|Pasiva avanzada
w|He failed because he didn't study. If he ___, he would have passed. (study)|had studied|Condicional 3
w|I hate this noise. I wish the neighbours ___ stop shouting. (deseo de que otro cambie, una palabra)|would|Wish con would
L|It is tempting to believe that more information leads to better decisions. In practice, people who are given long lists of options frequently postpone choosing, or end up less satisfied with what they picked. One explanation is that every extra alternative adds another imagined outcome to regret. This does not mean that choice is harmful in itself. When people know what they value before they start looking, a wide range can be useful. The trouble begins when they expect the options themselves to tell them what they want.|What effect can too many options have?|People delay their decisions;People decide faster;People regret nothing|When is a wide range useful?|When people already know what matters to them;When the options are very similar;When someone else decides
E|To be honest, I'd rather you hadn't mentioned the party to her. It was supposed to be a surprise.|Why is the speaker unhappy?|Someone revealed a secret;Nobody organised a party;The speaker wasn't invited
E|The proposal has its merits, but unless they can bring the costs down, I can't see the board approving it.|What does the speaker think will happen?|It will probably be rejected as it is;It will certainly be approved;The board has already approved it
`,`
#A1
g|___ is your name?|What;Who;Where;How|wh
g|My parents ___ in a small house.|live;lives;living;is live|presente
g|The keys are ___ the table.|on;at;of;to|inonat
g|She can ___ very well.|swim;swims;to swim;swimming|can
w|___ these your books? (be, presente)|Are|demostrativos
w|Escriba en plural: This box is heavy.|These boxes are heavy.|plurales
L|Anna's day: She gets up at six o'clock. She has breakfast with her sister. She goes to school by bus. After school, she studies in the library. She doesn't watch TV during the week, but on Saturday she watches films with her friends.|How does Anna go to school?|By bus;By car;On foot|When does she watch films?|On Saturday;Every day;After school
E|My sister is a nurse and my father is a taxi driver.|What is the father's job?|Taxi driver;Nurse;Doctor
E|It's cold today. Take your coat, please.|What is the weather like?|It is cold;It is hot;It is sunny
#A2
g|What ___ you do last Saturday?|did;do;were;have|did
g|My new phone isn't as ___ my old one.|good as;better as;good than;well than|comparativos
g|___ you ever eaten Japanese food?|Have;Did;Do;Are|perfecto
g|I ___ to finish this report today. My boss needs it.|have;must;should;can|modales
w|They ___ dinner when the phone rang. (have, acción en curso)|were having|pasadocont
w|Escriba con going to: I will visit my aunt.|I am going to visit my aunt.|goingto
L|For sale: a blue bicycle, two years old, in very good condition. I'm selling it because I have a new job in another city and I will drive to work. The price is 80 dollars, and it includes a lock and a small bag. Call me after six in the evening, because I can't answer the phone at work.|Why is the owner selling the bicycle?|Because of a new job in another city;Because the bicycle is broken;To buy a bigger bicycle|When should people call?|In the evening;In the morning;At lunchtime
E|We wanted to eat at the Italian restaurant, but it was full, so we had pizza at home.|Where did they eat?|At home;At the restaurant;At a friend's house
E|This jacket is nice, but it's too small. Do you have it in a bigger size?|What is the problem with the jacket?|The size;The colour;The price
#B1
g|I ___ that film twice. I don't want to see it again.|have seen;saw it;have saw;am seeing|perfecto
g|These cars ___ in Germany.|are made;make;are making;made by|pasiva
g|I don't mind ___ if there is no space on the bus.|walking;to walk;walk;walked|gerinf
g|You won't pass the exam ___ you study.|unless;if;because;so|Unless
w|How long ___ you been waiting? (ayudante, presente perfecto)|have|forsince
w|She told me: "I am busy". Complete: She told me that she ___ busy. (be, pasado)|was|Estilo indirecto
L|People often think that you need a gym to get fit, but research shows that small changes in daily life can make a real difference. Getting off the bus one stop earlier, using the stairs and standing up during phone calls all help. The key is to do these things every day rather than doing a lot of exercise once a month. Doctors also say that it is easier to keep a new habit if you connect it to something you already do, such as walking for ten minutes after lunch.|What is the main idea?|Small daily habits improve fitness;Gyms are the best place to exercise;Exercise once a month is enough|How can you keep a new habit more easily?|Join it to an existing routine;Pay for a gym;Do it only when you have time
E|If I'd known you were coming, I would have cooked something special.|What does this mean?|The speaker did not know about the visit;The speaker cooked a special meal;The visitor did not come
E|You can borrow my car this weekend as long as you bring it back before Sunday evening.|What is the condition?|Return the car before Sunday evening;Pay for the car;Drive it only on Sunday
#B2
g|He can't ___ the window. He was at school all day.|have broken;had broken;broke;be broken|Deducción en pasado
g|If she weren't so shy, she ___ to him at the party last night.|would have spoken;will have spoken;had spoken;speaks|Condicional mixto
g|The report ___ by the time the director arrives tomorrow.|will have been written;will be writing;has written;would be written|Futuro perfecto
g|Not only ___ late, but he also forgot the documents.|did he arrive;he arrived;he did arrive;arrived he|Inversión
w|I regret not calling her. I wish I ___ her. (call)|had called|Wish con pasado perfecto
w|We ___ our house painted last month. (otra persona la pintó; verbo have)|had|Have something done
L|Cities that plant trees along their streets usually advertise the benefits: cooler summers, cleaner air, happier residents. Fewer mention what happens afterwards. Young trees need regular watering for several years, and budgets seldom cover it, so a considerable share of them die before providing any shade. Announcing a million new trees makes headlines; keeping them alive does not. A city that planted half as many but looked after them properly would probably end up greener.|What problem does the writer describe?|Many trees die for lack of care;Trees make cities hotter;Residents dislike trees|What does the writer suggest?|Planting fewer trees and caring for them;Planting as many trees as possible;Spending more on advertising
E|I was about to give up when, out of nowhere, someone returned my wallet with all the money still inside.|How did the story end?|The speaker got everything back;The speaker never found the wallet;The wallet was returned empty
E|She's perfectly capable of doing the job. Whether she actually wants to is another matter.|What is the speaker unsure about?|Whether she is interested;Whether she is able;Whether the job exists
`,`
#A1
g|___ he your brother?|Is;Are;Do;Does|tobe
g|We ___ English on Mondays.|study;studies;studying;are study|presente
g|There is ___ old man at the door.|an;a;two;any|articulos
g|The children love ___ new school.|their;they;them;theirs|posesivos
w|He ___ coffee every morning. (drink, presente)|drinks|presente
w|Escriba en negativa: Ana can drive.|Ana cannot drive.;She cannot drive.|can
L|Welcome to the City Museum. We are open from Tuesday to Sunday, from ten to six. We are closed on Monday. Tickets are four dollars. Children under ten do not pay. You cannot eat or drink in the museum, but there is a café next to the shop.|When is the museum closed?|On Monday;On Sunday;On Tuesday|Who can enter for free?|Children under ten;Students;Everyone on Sunday
E|I don't like tea. I drink coffee in the morning and water with my lunch.|What does the speaker drink in the morning?|Coffee;Tea;Water
E|Our classroom is on the second floor, next to the library.|Where is the classroom?|Next to the library;In the library;On the first floor
#A2
g|She ___ breakfast this morning, so she's hungry now.|didn't have;didn't had;doesn't have;hasn't|did
g|Let's go by train. It's ___ than the bus.|faster;more fast;fastest;the faster|comparativos
g|The phone is ringing. I ___ it!|will answer;am going to answering;answered;answers|will
g|I went to the shop ___ some bread.|to buy;for buy;buying;for to buy|gerinf
w|We ___ at home yesterday evening. (be)|were|waswere
w|Escriba en pregunta: He is going to sell his car.|Is he going to sell his car?|goingto
L|Last summer I worked in a small café near the beach. I didn't earn much money, but I met people from many countries and practised my English every day. The mornings were quiet, but from twelve to three we were always busy. My favourite customer was an old man who came every day and told me stories about the sea.|What did the writer like about the job?|Meeting people and speaking English;The good salary;The free food|When was the café busy?|In the middle of the day;Early in the morning;At night
E|The doctor is not here on Wednesday. She can see you on Thursday at three thirty.|When can the doctor see the patient?|On Thursday;On Wednesday;On Tuesday
E|I like living in the country because it's quiet, but the nearest cinema is an hour away.|What is the problem with living in the country?|The cinema is far;It is noisy;It is expensive
#B1
g|I ___ my wallet! I can't find it anywhere.|have lost;lose;had lose;am losing|perfecto
g|She asked me where I ___.|lived;do live;did I live;do I live|Estilo indirecto
g|It was ___ cold that we went back home.|so;such;too;very|So y such
g|While he ___ dinner, the lights went out.|was cooking;cooked it;is cooking;has cooked|pasadocont
w|English ___ in many countries. (speak, pasiva en presente)|is spoken|pasiva
w|What would you do if you ___ a lot of money? (win)|won|cond2
L|My grandfather never learned to read properly. He left school at nine to help on the farm, and for most of his life he hid the problem. He used to say he had forgotten his glasses whenever someone gave him a form. When he was seventy, he finally told my mother the truth. She didn't laugh; she sat with him every evening for a year. The first letter he ever wrote was to thank her, and she still keeps it in her desk.|Why did he say he had forgotten his glasses?|To hide that he couldn't read;Because he often lost them;Because the forms were too long|Who taught him to read?|The writer's mother;A school teacher;The writer
E|I'd love to join you for dinner, but I have to finish a report that my boss needs first thing tomorrow.|What is the speaker doing?|Refusing an invitation;Making a reservation;Asking the boss for help
E|The price includes the hotel and breakfast, but you'll have to pay for the flights yourself.|What is not included?|The flights;The breakfast;The hotel
#B2
g|I'd rather you ___ smoke in here.|didn't;don't to;not;won't|Would rather
g|He was made ___ for the damage.|to pay;pay;paying;paid|Pasiva avanzada
g|You ___ told me earlier! Now it's too late.|should have;must have to;would have to;had better|Should have
g|She isn't answering. She may ___ asleep already.|have fallen;had fallen;fell;falling|Deducción en pasado
w|By 2030, they ___ in this house for twenty years. (live, futuro perfecto)|will have lived;will have been living|Futuro perfecto
w|If I hadn't missed the flight, I ___ in Rome now. (be, resultado actual)|would be;could be;might be|Condicional mixto
L|When a product fails, companies commonly ask customers what went wrong. The answers, though sincere, can be misleading. People tend to give reasons that sound logical, rather than admit that they simply never got round to using what they had bought. Watching how someone behaves at home for an afternoon may therefore reveal more than a hundred completed questionnaires. The method is slow and hard to scale, which is precisely why so few competitors bother with it.|Why can customers' answers be misleading?|They give reasons that merely sound sensible;They lie to get their money back;They do not remember the product|What is the advantage of observation, despite being slow?|It shows real behaviour that rivals miss;It is cheaper than questionnaires;It reaches more customers
E|It's not so much the salary that bothers me as the fact that nobody ever asks for our opinion.|What bothers the speaker most?|Not being listened to;Being badly paid;Having too much work
E|They were supposed to have finished the road by March, yet here we are in June, still driving through the mud.|What does the speaker say about the road?|It is behind schedule;It was finished in March;It will open in June
`,`
#A1
g|I ___ hungry. Let's eat!|am;is;are;have|tobe
g|___ your sister work here?|Does;Do;Is;Has|dodoes
g|___ apples are good, but those are bad.|These;This;That;A|demostrativos
g|We have English class ___ Monday.|on;in;at;to|inonat
w|There ___ a bank near my house. (be, presente)|is|thereis
w|Cambie «Ana and Luis» por un pronombre: I know Ana and Luis.|I know them.|objeto
L|This is my friend Pedro. He is twenty years old and he is a student. He has a small red car. He doesn't work in the week, but on Saturday and Sunday he works in his uncle's restaurant. He likes music and he plays the guitar.|When does Pedro work?|At the weekend;Every day;On Monday|What does Pedro have?|A red car;A restaurant;A red guitar
E|Excuse me, where is the bathroom? It's behind you, near the stairs.|Where is the bathroom?|Near the stairs;In front of the door;On the second floor
E|I get up at seven, but on Sunday I get up at ten.|What time does the speaker get up on Sunday?|At ten;At seven;At nine
#A2
g|My sister ___ me a book for my birthday last year.|gave;gived;gives;given|pasadoirr
g|He is the ___ student in the class.|best;better;good;most good|superlativos
g|___ people were at the party?|How many;How much;How;Who|wh
g|You ___ wear a uniform. It isn't necessary.|don't have to;mustn't;have to;shouldn't to|modales
w|We ___ never been to London. (ayudante del presente perfecto)|have|perfecto
w|Escriba en negativa: They were at school.|They were not at school.|waswere
L|Hi Ben, thanks for your message. I'm sorry, but I can't come to the football match on Friday because I'm going to help my brother move to his new flat. Are you free on Sunday? We could watch the game on TV at my house. My mum is making pizza! Tell me before Saturday. Jack|Why can't Jack go to the match?|He is going to help his brother;He doesn't like football;He is ill|What does Jack suggest for Sunday?|Watching a game at his house;Going to the stadium;Making pizza at Ben's house
E|I left my umbrella on the train this morning, and now it's raining!|Where is the umbrella?|On the train;At home;At the office
E|If you're cold, close the window. The heating isn't working today.|What should the person do?|Close the window;Turn on the heating;Open the window
#B1
g|The house ___ was built in 1900 is now a museum.|which;who;where;what|relativos
g|I ___ to the dentist yesterday.|went;have gone;have been;go|perfvspas
g|She said she ___ call me the next day.|would;will to;can;is|Estilo indirecto
g|He isn't here. He ___ be at work, because his car is gone.|must;should to;can to;has|Deducción en presente
w|If she ___ earlier, she wouldn't have missed the bus. (leave)|had left|Condicional 3
w|He stopped ___ two years ago, and now he feels better. (smoke)|smoking|gerinf
L|Last month our office tried an experiment: no emails on Wednesdays. If you needed something, you had to call or walk to the other person's desk. On the first Wednesday everybody complained. By the third, however, most people said they were finishing their work earlier. Two colleagues who had written to each other for years finally met. Not everyone was happy, because the sales team lost some messages from customers. The boss has decided to continue, but only for messages inside the company.|What was the result of the experiment for most people?|They finished their work earlier;They worked longer hours;They wrote more emails|What will change now?|Emails to customers will be allowed;The experiment will stop;Everyone will work from home
E|I used to hate vegetables when I was a child, but now I eat them almost every day.|What is true now?|The speaker often eats vegetables;The speaker hates vegetables;The speaker never cooks
E|The shop said they'd send the sofa on Monday, but it's Thursday and I'm still sitting on the floor.|What is the problem?|The sofa has not arrived;The sofa is broken;The shop sent two sofas
#B2
g|She denied ___ the money.|having taken;to have taken;to take;have taken|Gerundio perfecto
g|___ hard he tried, he couldn't open the door.|However;Whatever;Although;Despite|However + adjetivo o adverbio
g|I look forward to ___ from you soon.|hearing;hear;be heard;heard|Preposición to + ing
g|If he had taken the job, he ___ in Paris today.|would be living;will be living;had lived;lives|Condicional mixto
w|It was a mistake to sell the car. We ___ it. (should, not sell)|should not have sold;ought not to have sold|Should have
w|My phone ___ right now, so I can't use it. (repair, pasiva en curso)|is being repaired|Pasiva avanzada
L|Languages disappear at a surprising rate, and the usual reaction is to record the last speakers before it is too late. Recordings are valuable to researchers, but a language kept only in an archive is closer to a museum piece than to a living thing. Communities that have managed to reverse the decline did something less dramatic: they made sure that children heard the language at breakfast, in shops and in jokes. Grammar books helped, yet they were never the decisive factor.|What does the writer think of recordings?|They are useful but do not keep a language alive;They are a waste of time;They are the best way to save a language|What made the difference in successful communities?|Everyday use with children;Better grammar books;More researchers
E|I'm not against the idea as such. I just think we're rushing into it without having thought through the consequences.|What does the speaker recommend?|Taking more time to consider it;Rejecting the idea completely;Starting immediately
E|Hardly had we sat down to eat when the fire alarm went off, and that was the end of our dinner.|What happened?|The dinner was interrupted almost at once;They finished dinner before the alarm;They never found the restaurant
`].map((t,v)=>{const q=[];let b='',n=0;t.trim().split('\n').forEach(z=>{if(z[0]==='#'){b=z.slice(1);n=0;return}const p=z.split('|'),id=()=>`${v+1}${b}.${n++}`,k=p[0];
  if(k==='g')q.push({id:id(),b,k,p:p[1],op:p[2].split(';'),l:p[3]});
  else if(k==='w')q.push({id:id(),b,k,p:p[1],ok:p[2].split(';'),l:p[3]});
  else if(k==='L')for(let i=2;i<6;i+=2)q.push({id:id(),b,k,t:p[1],p:p[i],op:p[i+1].split(';')});
  else q.push({id:id(),b,k:'E',t:p[1],p:p[2],op:p[3].split(';')})});return q});
const HABS=[['Gramática','gw'],['Lectura','L'],['Escucha','E']];
const DESC={'':['Antes de A1','Está empezando. El nivel 1 de la app es el punto de partida.'],
A1:['A1, principiante','Entiende y usa frases muy sencillas sobre usted, su familia y su rutina, si le hablan despacio.'],
A2:['A2, básico','Se comunica en situaciones cotidianas y cuenta de forma simple lo que hizo, lo que hace y sus planes.'],
B1:['B1, intermedio','Entiende las ideas principales de temas conocidos, narra experiencias y explica sus opiniones con frases conectadas.'],
B2:['B2, intermedio alto','Entiende las ideas principales de textos complejos y distingue matices y opiniones que no se dicen de forma directa.']};
/* r: {id:1|0}; un nivel se alcanza con 70 % propio y al menos 60 % en cada nivel anterior */
function calificaNivel(q,r){
  const pc=f=>{const x=q.filter(e=>f(e)&&e.id in r);return x.length?Math.round(100*x.filter(e=>r[e.id]).length/x.length):null};
  const b=BANDAS.map(n=>pc(e=>e.b===n)||0);let i=-1;
  b.forEach((p,j)=>{if(p>=70&&b.slice(0,j).every(x=>x>=60))i=j});
  return{niv:i<0?'':BANDAS[i],b,h:HABS.map(h=>pc(e=>h[1].includes(e.k)))};
}
