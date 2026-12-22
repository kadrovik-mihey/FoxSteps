export const sections=['С нуля','Часть 1','Часть 2']
export const units=[
['Буквы и звуки',0],['Знакомство',1],['Счёт до десяти',2],['Животные',3],['Цвета',15],['Моя семья',4],['В школе',12],['Мой день',13],
['Снова вместе',12],['Семья и друзья',4],['Мир профессий',5],['Вкусная еда',6],['В зоопарке',7],['Как прошёл день',14],['Мир сказок',9],['Яркие моменты',10],['Скоро каникулы',11]
] as const
export const part=(n:number)=>n<8?0:n<13?1:2
export const tag=(n:number)=>n<8?'Тема '+(n+1):n===8?'Введение':'Модуль '+(n-8)
export const labels=['Back together!','Family & friends!','A working day!','Tasty treats!','At the zoo!','Where were you yesterday?','Tell the tale!','Days to remember!','Places to go!']
export type Lesson={id:string;u:number;title:string;code:string;words:string[][];rule:string;en:string;ru:string;gap:string;choices:string[];read:string[]}
export const lessons:Lesson[]=[]
let u=-1
function group(){u++}
function l(title:string,vocab:string,rule:string,en:string,ru:string,gap:string,opts:string,read=''){
 const i=lessons.filter(e=>e.u===u).length;
 const code=u<8?'Шаг '+(i+1):u===8?['a','b'][i]:String((u-9)*2+1+Math.floor(i/2))+['a','b'][i%2]
 lessons.push({id:u+'-'+i,u,title,code,words:vocab.split('|').map(p=>p.split('=')),rule,en,ru,gap,choices:opts.split('|'),read:read?read.split('|'):[]})
}
group()
l('Читаем первые слова','cat=кот|hat=шляпа|bat=летучая мышь|mat=коврик|rat=крыса','Нажми на динамик. В слове cat три звука. Протяни их медленно и соедини. В конце всех пяти слов слышится одно и то же сочетание at.','A cat','Кот','Кот — c_t','a|i|u')
l('Звуки в коротких словах','pen=ручка|ten=десять|sit=сидеть|dog=собака|sun=солнце','Меняем гласную в середине слова. Послушай, как звучат e в pen, i в sit, o в dog и u в sun.','A red pen','Красная ручка','Солнце — s_n','u|i|a')
l('Две буквы вместе','fish=рыба|ship=корабль|chick=цыплёнок|cheese=сыр|shop=магазин','Сочетание sh звучит похоже на «ш», а ch в chick — на «ч». Послушай начало и конец каждого слова.','A little fish','Маленькая рыбка','Корабль — __ip','sh|ch|th')
group()
l('Привет и пока','hello=привет|goodbye=до свидания|yes=да|no=нет|name=имя','Чтобы представиться, скажи My name is и добавь своё имя. Например, My name is Max.','My name is Ann','Меня зовут Энн','My name ___ Ben.','is|am|are')
l('Я и ты','I=я|you=ты|happy=счастливый|friend=друг|my=мой','После I ставим am, а после you — are. По-русски мы говорим «Я рад», а по-английски нужно три слова.','I am happy','Я рад','You ___ my friend.','are|am|is')
group()
l('Один, два, три','one=один|two=два|three=три|four=четыре|five=пять','Один кот — one cat. Если котов несколько, к cat добавляем s.','I see two cats','Я вижу двух котов','Three ___ — три кота.','cats|cat|a cat')
l('Сколько тебе лет?','six=шесть|seven=семь|eight=восемь|nine=девять|ten=десять','На вопрос How old are you? ответь I am и назови возраст. Можно добавить years old — «лет».','I am nine','Мне девять лет','Мне восемь лет. I am ___.','eight|seven|ten')
group()
l('Кто живёт дома?','dog=собака|hamster=хомяк|rabbit=кролик|parrot=попугай|kitten=котёнок','Чтобы сказать «у меня есть», используй I have got. Перед названием одного питомца здесь ставим a.','I have got a rabbit','У меня есть кролик','I ___ got a dog.','have|has|is')
l('Что умеют звери?','run=бегать|jump=прыгать|swim=плавать|fly=летать|climb=карабкаться','Can означает «умеет» или «может». После can действие пишем без окончаний.','A bird can fly','Птица умеет летать','A fish can ___.','swim|swims|swimming')
group()
l('Краски вокруг','red=красный|green=зелёный|blue=синий|yellow=жёлтый|pink=розовый','Сначала назови цвет, затем предмет. A red ball — красный мяч.','I see a green ball','Я вижу зелёный мяч','Синий мяч — a ___ ball.','blue|red|pink')
l('Свет и тень','black=чёрный|white=белый|brown=коричневый|purple=фиолетовый|orange=оранжевый','Если говоришь о цвете предмета, начни с It is — «Он такого-то цвета».','It is purple','Он фиолетовый','It ___ white.','is|am|are')
group()
l('Семейный альбом','mum=мама|dad=папа|brother=брат|sister=сестра|family=семья','This is значит «это». Добавь my перед словом, чтобы представить кого-то из семьи.','This is my brother','Это мой брат','This ___ my dad.','is|are|am')
l('Он и она','he=он|she=она|we=мы|they=они|kind=добрый','С he и she ставим is. Если говорим о нескольких людях, используй we are или they are.','She is kind','Она добрая','They ___ kind.','are|is|am')
group()
l('Что в рюкзаке?','book=книга|pencil=карандаш|bag=сумка|ruler=линейка|rubber=ластик','The book — та самая книга. In значит «в». Вопрос Where? означает «Где?».','The book is in my bag','Книга в моей сумке','Ручка в сумке. The pen is ___ the bag.','in|on|under')
l('Понимаем задания','listen=слушай|read=читай|write=пиши|repeat=повторяй|look=смотри','В задании первым часто идёт слово-действие. And соединяет два действия. Сначала выполни первое, затем второе.','Listen and repeat','Послушай и повтори','Читай и пиши. Read and ___.','write|look|listen')
group()
l('С утра до вечера','morning=утро|afternoon=день после полудня|evening=вечер|night=ночь|today=сегодня','Утром — in the morning. Днём и вечером тоже говорим in the, а ночью — at night.','I play in the evening','Я играю вечером','I sleep ___ night.','at|in|on')
l('Дела каждый день','wake up=просыпаться|eat=есть|play=играть|sleep=спать|go=идти','После I ставим действие без окончания. Every day означает «каждый день».','I play every day','Я играю каждый день','I ___ at seven.','wake up|wakes up|waking up')
group()
l('Снова в классе','class=класс|school=школа|teacher=учитель|friend=друг|see=видеть','Nice to see you говорят, когда рады встрече. Слово again значит «снова».','Nice to see you again','Рад снова тебя видеть','Nice to ___ you.','see|sees|seeing')
l('Моя анкета','surname=фамилия|age=возраст|subject=учебный предмет|number=номер|favourite=любимый','What is your name? — «Как тебя зовут?» Вместо name можно спросить про любимый предмет — favourite subject.','My favourite subject is English','Мой любимый предмет — английский','What ___ your surname?','is|are|am')
group()
l('Опиши человека','tall=высокий|short=невысокий|slim=стройный|kind=добрый|funny=забавный|dark hair=тёмные волосы','What does he look like? — вопрос о внешности. What is he like? — о характере. Чтобы связать два качества, скажи and.','He is tall and slim','Он высокий и стройный','She ___ very kind.','is|are|am')
l('Родственники','uncle=дядя|aunt=тётя|cousin=двоюродный брат или сестра|baby=малыш|friendly=дружелюбный|fair hair=светлые волосы','С he и she говори has got — «у него или у неё есть». С I, you, we, they используй have got.','My aunt has got fair hair','У моей тёти светлые волосы','My uncle ___ got dark hair.','has|have|am')
l('Что происходит сейчас?','skating=катание на коньках|skiing=катание на лыжах|sailing=плавание под парусом|diving=ныряние|surfing=сёрфинг','Для действия прямо сейчас нужны am, is или are и слово с окончанием -ing. They are skating — они катаются на коньках.','We are skiing now','Мы сейчас катаемся на лыжах','She ___ diving now.','is|am|are')
l('Мои вещи','watch=наручные часы|camera=фотоаппарат|guitar=гитара|helmet=шлем|bike=велосипед','This — один предмет рядом, these — несколько рядом. Для предметов вдали используй that и those.','These are my bikes','Это мои велосипеды','___ is my camera here.','This|These|Those','This is Tom. He has got a bike and a blue helmet. His sister has got a camera.|У кого фотоаппарат?|У сестры Тома|У Тома|У папы')
group()
l('В нашем городе','hospital=больница|station=станция|bakery=пекарня|garage=гараж|post office=почта','Чтобы рассказать, где работаешь, используй I work at. Перед названием места часто стоит a.','I work at a hospital','Я работаю в больнице','I ___ at a bakery.','work|works|working')
l('Кем работает мама?','nurse=медсестра|baker=пекарь|vet=ветеринар|waiter=официант|mechanic=механик','Для he и she в рассказе о постоянной работе добавь -s. В вопросе does уже выполняет эту работу, поэтому остаётся work.','My dad works in a garage','Папа работает в гараже','Where does she ___?','work|works|working')
l('Время для спорта','tennis=теннис|badminton=бадминтон|hockey=хоккей|often=часто|always=всегда|never=никогда','How often? — «Как часто?» Слово often ставим перед действием. At ставим перед точным временем.','I often play tennis','Я часто играю в теннис','We play hockey ___ six.','at|on|in')
l('Что нужно делать?','wear=носить одежду|uniform=форма|help=помогать|clean=чистить|early=рано','Have to — «нужно». С he и she говорим has to. После to идёт действие без окончания.','She has to wear a uniform','Ей нужно носить форму','We ___ to get up early.','have|has|are','Nick is a baker. He works at a bakery. He has to get up at five.|Во сколько Ник встаёт?|В пять|В шесть|В семь')
group()
l('Фруктовый салат','apple=яблоко|banana=банан|grapes=виноград|lemon=лимон|mango=манго|sugar=сахар','Если можно сосчитать поштучно, спрашивай How many? Про сахар или воду спрашивай How much?','How many apples do we need','Сколько яблок нам нужно?','How ___ sugar do we need?','much|many|old')
l('Заглянем на кухню','milk=молоко|flour=мука|butter=сливочное масло|egg=яйцо|bread=хлеб|rice=рис','Когда что-то есть, подойдёт some. В вопросах о наличии и в отрицаниях часто нужно any.','We have got some milk','У нас есть молоко','Have you got ___ flour?','any|a|an')
l('В магазине','bottle=бутылка|carton=пакет для напитка|loaf=буханка|bar=плитка|jar=банка|packet=пачка','Соедини упаковку и продукт словом of. A bottle of water — бутылка воды. How much is it? — «Сколько это стоит?»','A loaf of bread','Буханка хлеба','A bar ___ chocolate.','of|in|at')
l('Вежливая просьба','please=пожалуйста|water=вода|juice=сок|cake=торт|tea=чай','Чтобы вежливо попросить угощение, начни с May I have и закончи словом please.','May I have some juice','Можно мне сока?','___ I have some tea, please?','May|Am|Has','I want to make a cake. I have got eggs and milk but I need some flour.|Что нужно купить?|Муку|Молоко|Яйца')
group()
l('Чем заняты звери?','monkey=обезьяна|seal=тюлень|elephant=слон|dolphin=дельфин|whale=кит|polar bear=белый медведь','Now — «сейчас». В вопросе поставь is или are в начало. Is it swimming? — «Оно плывёт?»','The seals are swimming','Тюлени плывут','___ the monkey climbing now?','Is|Are|Am')
l('Обычно или сейчас?','usually=обычно|now=сейчас|every day=каждый день|at the moment=в данный момент|sometimes=иногда','Привычка — it swims. Действие прямо сейчас — it is swimming. Смотри на подсказки usually и now.','The dolphin usually swims here','Дельфин обычно плавает здесь','Look! The dolphin ___ now.','is jumping|jumps|jump')
l('Кто больше?','big=большой|small=маленький|fast=быстрый|slow=медленный|strong=сильный','Чтобы сравнить, допиши -er и поставь than — «чем». В bigger буква g удваивается.','A whale is bigger than a seal','Кит больше тюленя','A horse is ___ than a tortoise.','faster|fast|fastest')
l('Правила зоопарка','feed=кормить|touch=трогать|rubbish=мусор|bin=урна|animal=животное','Must означает «надо», а must not — «нельзя». После них назови действие без to.','You must not feed the animals','Нельзя кормить животных','Нужно соблюдать правила. You ___ follow the rules.','must|must not|are','The sign says “You must not touch the monkeys. Put rubbish in the bin.”|Что запрещено?|Трогать обезьян|Выбрасывать мусор в урну|Смотреть на зверей')
group()
l('Чаепитие','first=первый|second=второй|third=третий|fourth=четвёртый|fifth=пятый|twelfth=двенадцатый','Если важен порядок, используй first, second, third. Перед таким словом часто ставим the.','I am the first','Я первый','Второй день — the ___ day.','second|two|three')
l('Где ты был?','yesterday=вчера|home=дом|park=парк|cinema=кинотеатр|party=вечеринка','Когда говорим о прошлом, вместо am и is ставим was. Вместо are ставим were. Вспомни пары I was, we were.','I was at home yesterday','Вчера я был дома','They ___ at the party.','were|was|is')
l('Моё настроение','sad=грустный|bored=скучающий|angry=сердитый|scared=испуганный|tired=уставший|hungry=голодный','Для вопроса вынеси was или were в начало. Were you sad? — «Тебе было грустно?» Отвечай Yes, I was или No, I wasn’t.','Were you tired','Ты устал?','___ she hungry yesterday?','Was|Were|Are')
l('Когда это было?','last week=на прошлой неделе|ago=назад|last night=вчера вечером|month=месяц|year=год','Ago ставим после отрезка времени. Two days ago — два дня назад. А last ставим в начале.','We were here a year ago','Мы были здесь год назад','Two weeks ___ — две недели назад.','ago|last|yesterday','Yesterday it was rainy. Sam was at home with his cat. They were happy.|С кем был Сэм?|С котом|С друзьями|С мамой')
group()
l('Заяц и черепаха','hare=заяц|tortoise=черепаха|race=забег|slowly=медленно|quickly=быстро','Для рассказа о прошлом к правильному глаголу прибавь -ed. Walk превращается в walked, а start — в started.','The tortoise walked slowly','Черепаха шла медленно','The race ___ yesterday.','started|starts|starting')
l('Вчерашние дела','played=играл|visited=навестил|watched=смотрел|studied=учился|stopped=остановился','Если перед y согласная, замени y на i и добавь -ed. Например, study превращается в studied. В play перед y гласная, поэтому пишем played.','We visited our friends','Мы навестили друзей','Yesterday I ___ English.','studied|studyed|studies')
l('Что случилось в саду?','lamb=ягнёнок|garden=сад|river=река|follow=следовать|cross=пересекать','Для вопроса о прошлом поставь Did в начало. Действие после него идёт без -ed. Did it rain? — «Шёл дождь?»','Did the lamb follow you','Ягнёнок пошёл за тобой?','Did she ___ the river?','cross|crossed|crosses')
l('Придумай конец сказки','king=король|queen=королева|castle=замок|princess=принцесса|forest=лес','Чтобы сказать, чего не случилось, поставь did not перед действием. Окончание -ed у действия убери.','The king did not laugh','Король не засмеялся','She did not ___ in the castle.','live|lived|lives','A princess walked into a forest. She helped a little bird. The bird followed her home.|Кто пошёл за принцессой?|Птичка|Король|Ягнёнок')
group()
l('Запомнившийся день','went=пошёл|saw=увидел|ate=съел|had=имел|made=сделал|took=взял','Некоторые слова в прошлом меняются целиком. Запомни пары go и went, see и saw, eat и ate.','I saw a rainbow','Я увидел радугу','Yesterday we ___ to the park.','went|go|going')
l('Выходные с друзьями','met=встретил|wrote=написал|bought=купил|read a book=читать книгу|rode=катался','После did верни слову обычную форму. В рассказе — I bought, в вопросе — Did you buy?','Did you buy a book','Ты купил книгу?','Did he ___ his friends?','meet|met|meets')
l('Кто самый быстрый?','clever=умный|pretty=красивый|shy=застенчивый|loud=громкий|best=лучший','Для слова «самый» часто используем the и окончание -est. Fast — the fastest. У good особая форма — the best.','He is the fastest','Он самый быстрый','Лучший день — the ___ day.','best|better|good')
l('Волшебные мгновения','fireworks=фейерверк|celebrate=праздновать|drum=барабан|trumpet=труба|mountains=горы','У happy перед y стоит согласная. Меняем y на i и добавляем -est. Получается the happiest — «самый счастливый».','It was the happiest day','Это был самый счастливый день','The ___ girl — самая красивая девочка.','prettiest|prettier|pretty','Last week we went to a concert. My brother played the drum. I took photos.|Что делал брат?|Играл на барабане|Фотографировал|Пел')
group()
l('Куда поедем летом?','Greece=Греция|Italy=Италия|Spain=Испания|Russia=Россия|Turkey=Турция|Mexico=Мексика','О планах скажи I am going to и добавь действие. Для he выбирай is, а для we и they — are.','I am going to visit Italy','Я собираюсь посетить Италию','We ___ going to visit Spain.','are|am|is')
l('Собираем чемодан','tent=палатка|lake=озеро|seaside=морское побережье|go camping=идти в поход|suitcase=чемодан','Спроси о планах, поставив am, is или are перед человеком. Are you going to swim? — «Ты собираешься плавать?»','Are you going to go camping','Ты собираешься в поход?','___ he going to take a tent?','Is|Are|Am')
l('Прогноз погоды','sunny=солнечно|cloudy=облачно|windy=ветрено|rainy=дождливо|warm=тепло|cold=холодно','В прогнозе на будущее ставь will и обычную форму действия. It will be warm — «Будет тепло».','It will be sunny tomorrow','Завтра будет солнечно','It will ___ cold.','be|is|was')
l('Письмо с каникул','holiday=каникулы|travel=путешествовать|relax=отдыхать|tomorrow=завтра|postcard=открытка','Will not означает, что чего-то не будет. Сокращённо — won’t. После will и won’t используй глагол без to.','I will send a postcard','Я отправлю открытку','She will ___ tomorrow.','travel|travels|travelled','We are going to go to the lake tomorrow. It will be warm. We will swim and have a picnic.|Куда ребята собираются завтра?|К озеру|В горы|В школу')
export const words=[...new Map(lessons.flatMap(l=>l.words).map(w=>[w[0],w])).values()]
export function tasks(l:Lesson){
 const qs=l.words.map(([en,ru],i)=>{
 const dir=i%2===0, sound=i===2
 const choices=[dir?ru:en,...[1,2].map(n=>l.words[(i+n)%l.words.length][dir?1:0])]
 return {title:sound?'Послушай и выбери перевод':dir?'Как переводится слово?':'Выбери по-английски',prompt:dir?en:ru,choices,hint:en+' — '+ru,sound,build:false,audio:dir?en:''}
 })
 qs.push({title:'Заполни пропуск',prompt:l.gap,choices:l.choices,hint:l.rule,sound:false,build:false,audio:''})
 qs.push({title:'Собери фразу по словам',prompt:l.ru,choices:[l.en],hint:l.rule+' Начни со слова «'+l.en.split(' ')[0]+'».',sound:false,build:true,audio:''})
 if(l.read.length)qs.push({title:l.read[1],prompt:l.read[0],choices:l.read.slice(2),hint:'Послушай текст ещё раз. Найди в нём слова из вопроса.',sound:false,build:false,audio:l.read[0]})
 return qs
}
