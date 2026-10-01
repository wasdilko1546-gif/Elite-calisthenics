CREATE TABLE public.cali_quiz_questions (
  id text PRIMARY KEY,
  question text NOT NULL CHECK (char_length(question) BETWEEN 10 AND 300),
  option_a text NOT NULL CHECK (char_length(option_a) BETWEEN 1 AND 160),
  option_b text NOT NULL CHECK (char_length(option_b) BETWEEN 1 AND 160),
  option_c text NOT NULL CHECK (char_length(option_c) BETWEEN 1 AND 160),
  option_d text NOT NULL CHECK (char_length(option_d) BETWEEN 1 AND 160),
  correct_answer text NOT NULL CHECK (correct_answer IN ('A','B','C','D')),
  category text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('easy','medium','hard')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.cali_quiz_questions TO service_role;
ALTER TABLE public.cali_quiz_questions ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.cali_quiz_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_ids text[] NOT NULL CHECK (array_length(question_ids, 1) = 10),
  current_index integer NOT NULL DEFAULT 0 CHECK (current_index BETWEEN 0 AND 10),
  question_started_at timestamptz NOT NULL DEFAULT now(),
  total_xp integer NOT NULL DEFAULT 0 CHECK (total_xp >= 0),
  correct_answers integer NOT NULL DEFAULT 0 CHECK (correct_answers BETWEEN 0 AND 10),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed')),
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
GRANT SELECT ON public.cali_quiz_sessions TO authenticated;
GRANT ALL ON public.cali_quiz_sessions TO service_role;
ALTER TABLE public.cali_quiz_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quiz sessions own read" ON public.cali_quiz_sessions FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.cali_quiz_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.cali_quiz_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id text NOT NULL REFERENCES public.cali_quiz_questions(id),
  selected_answer text CHECK (selected_answer IN ('A','B','C','D')),
  is_correct boolean NOT NULL,
  xp_awarded integer NOT NULL DEFAULT 0 CHECK (xp_awarded IN (0,40,60,80,100)),
  response_seconds integer NOT NULL CHECK (response_seconds BETWEEN 0 AND 20),
  answered_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, question_id)
);
GRANT SELECT ON public.cali_quiz_answers TO authenticated;
GRANT ALL ON public.cali_quiz_answers TO service_role;
ALTER TABLE public.cali_quiz_answers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quiz answers own read" ON public.cali_quiz_answers FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.cali_quiz_stats (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  total_xp integer NOT NULL DEFAULT 0 CHECK (total_xp >= 0),
  quiz_completed integer NOT NULL DEFAULT 0 CHECK (quiz_completed >= 0),
  correct_answers integer NOT NULL DEFAULT 0 CHECK (correct_answers >= 0),
  total_answers integer NOT NULL DEFAULT 0 CHECK (total_answers >= 0),
  achieved_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cali_quiz_stats TO authenticated;
GRANT ALL ON public.cali_quiz_stats TO service_role;
ALTER TABLE public.cali_quiz_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quiz stats own read" ON public.cali_quiz_stats FOR SELECT TO authenticated USING (auth.uid() = user_id);

INSERT INTO public.cali_quiz_questions (id, question, option_a, option_b, option_c, option_d, correct_answer, category, difficulty) VALUES
('q001','Какой снаряд чаще всего используют для подтягиваний?','Турник','Штанга','Беговая дорожка','Велотренажёр','A','калистеника','easy'),
('q002','Как называется подъём тела из виса до положения над перекладиной?','Приседание','Планка','Мост','Выход силой','D','калистеника','easy'),
('q003','Что означает строгая техника подтягивания?','Только половина амплитуды','С помощью партнёра','Без раскачивания и рывков','С прыжком от пола','C','калистеника','easy'),
('q004','Какая мышца является одной из основных при подтягивании?','Большая ягодичная мышца','Широчайшая мышца спины','Икроножная мышца','Камбаловидная мышца','B','калистеника','medium'),
('q005','Какой хват обычно сильнее включает бицепс в подтягиваниях?','Обратный','Широкий прямой','Без большого пальца','Смешанный','A','калистеника','medium'),
('q006','Как называется положение лопаток в верхней фазе правильного подтягивания?','Элевация и протракция','Только элевация','Только протракция','Депрессия и ретракция','D','калистеника','hard'),
('q007','Где обычно проводят уличные тренировки воркаута?','На велотреке','В бассейне','На спортивной площадке','На ледовом катке','C','воркаут','easy'),
('q008','Какое движение сочетает тягу и жим над перекладиной?','Приседание','Выход силой','Подъём коленей','Австралийское подтягивание','B','воркаут','medium'),
('q009','Что помогает сохранять устойчивое положение корпуса в планке?','Напряжение мышц кора','Задержка дыхания','Сведение стоп вместе любой ценой','Расслабление живота','A','спортивная техника','easy'),
('q010','Какая позиция запястья предпочтительна в обычном отжимании?','Максимально согнутая внутрь','Полностью расслабленная','Вывернутая наружу','Нейтральная без болезненного перегиба','D','спортивная техника','medium'),
('q011','Что означает термин «полая позиция» в гимнастике?','Расслабленные ноги','Опора только на шею','Подкручивание таза и напряжённый кор','Сильный прогиб поясницы','C','спортивная техника','hard'),
('q012','Какой элемент выполняют с телом параллельно земле лицом вверх?','Флажок','Передний вис','Стойка на руках','Уголок','B','калистеника','medium'),
('q013','Какая прогрессия переднего виса обычно проще?','Группировка','Полный вис','Вис на одной руке','Полный вис с весом','A','калистеника','hard'),
('q014','На каких снарядах обычно выполняют отжимания на брусьях?','Футбольные ворота','Гимнастическое бревно','Беговые колодки','Параллельные брусья','D','калистеника','easy'),
('q015','Какой сустав преимущественно разгибается при подъёме в отжимании на брусьях?','Коленный','Лучезапястный','Локтевой','Голеностопный','C','калистеника','medium'),
('q016','Как называется статическое удержание тела боком к опоре?','Мост','Флажок','Передний вис','Уголок','B','калистеника','hard'),
('q017','Куда должен быть направлен взгляд в стойке на руках?','В пространство между ладонями','Строго в потолок','На стопы','В сторону','A','спортивная техника','easy'),
('q018','Какое действие пальцами помогает балансировать в стойке на руках?','Полное расслабление','Сжатие пальцев в кулак','Отрыв ладоней','Давление в пол','D','спортивная техника','medium'),
('q019','Что уменьшает момент силы в прогрессии переднего виса?','Добавление утяжелителя на стопы','Удлинение тела','Приближение ног к корпусу','Выпрямление ног','C','спортивная техника','hard'),
('q020','Как называется подготовительная часть тренировки?','Пауза','Разминка','Заминка','Финиш','B','общая физическая подготовка','easy'),
('q021','Какой принцип означает постепенное увеличение нагрузки?','Прогрессивная перегрузка','Случайная нагрузка','Полный покой','Постоянное снижение объёма','A','общая физическая подготовка','medium'),
('q022','Что обычно измеряет RPE в тренировках?','Частоту шагов','Длину конечностей','Температуру воздуха','Субъективную тяжесть усилия','D','общая физическая подготовка','hard'),
('q023','Какая мышечная группа находится на передней поверхности плеча?','Икроножная','Трапециевидная','Бицепс','Трицепс','C','мышцы','easy'),
('q024','Какова основная функция трицепса?','Подъём стопы','Разгибание локтя','Сгибание колена','Поворот головы','B','мышцы','medium'),
('q025','Какая мышца стабилизирует лопатку и участвует в её протракции?','Передняя зубчатая','Двуглавая бедра','Камбаловидная','Грудинно-ключично-сосцевидная','A','мышцы','hard'),
('q026','Сколько игроков одной команды одновременно находится на поле в футболе в начале матча?','9','10','12','11','D','футбол','easy'),
('q027','Какова продолжительность основного времени футбольного матча?','100 минут','120 минут','90 минут','80 минут','C','футбол','medium'),
('q028','Сколько метров составляет расстояние от точки пенальти до линии ворот?','15 метров','11 метров','9 метров','12 метров','B','футбол','hard'),
('q029','Сколько очков обычно даёт штрафной бросок в баскетболе?','1','2','3','4','A','баскетбол','easy'),
('q030','Сколько игроков одной команды одновременно играет на площадке?','6','7','4','5','D','баскетбол','medium'),
('q031','Сколько секунд даётся команде НБА на атаку?','30','35','24','20','C','баскетбол','hard'),
('q032','Как называется счёт 40:40 в теннисе?','Тай-брейк','Ровно','Матчбол','Брейк','B','теннис','easy'),
('q033','Сколько выигранных сетов обычно нужно мужчине для победы в матче турнира Большого шлема?','3','1','2','4','A','теннис','medium'),
('q034','Какова высота сетки в центре теннисного корта?','1,00 м','0,80 м','1,20 м','0,914 м','D','теннис','hard'),
('q035','Какой стиль плавания выполняют на спине?','Брасс','Кроль на груди','Плавание на спине','Баттерфляй','C','плавание','easy'),
('q036','Сколько метров в олимпийском бассейне?','100','50','25','40','B','плавание','medium'),
('q037','В каком стиле старт выполняется из воды?','На спине','Брасс','Баттерфляй','Кроль на груди','A','плавание','hard'),
('q038','Какова длина марафонской дистанции?','40 км','45 км','50 км','42,195 км','D','лёгкая атлетика','easy'),
('q039','Сколько метров составляет один круг стандартного открытого стадиона по первой дорожке?','300','500','400','200','C','лёгкая атлетика','medium'),
('q040','Сколько барьеров преодолевают в мужском беге на 110 метров с барьерами?','12','10','8','9','B','лёгкая атлетика','hard'),
('q041','Какой гимнастический снаряд представляет собой узкую горизонтальную поверхность?','Бревно','Кольца','Конь','Перекладина','A','гимнастика','easy'),
('q042','Сколько колец используется в упражнении на гимнастических кольцах?','1','3','4','2','D','гимнастика','medium'),
('q043','Как называется отсутствие шага после приземления в гимнастике?','Соскок','Мах','Зафиксированное приземление','Разбег','C','гимнастика','hard'),
('q044','Как часто проходят летние Олимпийские игры?','Раз в 5 лет','Раз в 4 года','Каждый год','Раз в 2 года','B','олимпийские виды спорта','easy'),
('q045','Сколько колец изображено на олимпийском символе?','5','4','6','7','A','олимпийские виды спорта','medium'),
('q046','В каком году прошли первые современные Олимпийские игры?','1900','1888','1912','1896','D','олимпийские виды спорта','hard'),
('q047','Сколько касаний разрешено команде до возврата мяча через сетку?','4','5','3','2','C','волейбол','easy'),
('q048','Сколько игроков одной команды одновременно находится на площадке?','8','6','5','7','B','волейбол','medium'),
('q049','Сколько периодов в стандартном хоккейном матче?','3','2','4','5','A','хоккей','easy'),
('q050','Как называется команда судьи, после которой боксёры прекращают действие?','Гол','Аут','Сет','Стоп','D','бокс','medium'),
('q051','В какой стране зародились древние Олимпийские игры?','Франция','Египет','Греция','Италия','C','история спорта','easy'),
('q052','Кто основал Международный олимпийский комитет?','Спиридон Луис','Пьер де Кубертен','Томас Бах','Джесси Оуэнс','B','история спорта','medium'),
('q053','В каком городе прошли первые зимние Олимпийские игры 1924 года?','Шамони','Осло','Инсбрук','Саппоро','A','история спорта','hard'),
('q054','В каком виде спорта прославился Майкл Джордан?','Теннис','Плавание','Лёгкая атлетика','Баскетбол','D','известные спортсмены','easy'),
('q055','В каком виде спорта прославился Усэйн Болт?','Гимнастика','Бокс','Спринтерский бег','Плавание','C','известные спортсмены','easy'),
('q056','С какой страной связан футболист Лионель Месси на уровне сборной?','Португалия','Аргентина','Испания','Бразилия','B','известные спортсмены','medium'),
('q057','В каком виде спорта выступала Серена Уильямс?','Теннис','Гольф','Баскетбол','Фехтование','A','известные спортсмены','medium'),
('q058','Кто первым получил идеальную оценку 10,0 в олимпийской гимнастике?','Симона Байлз','Ольга Корбут','Лариса Латынина','Надя Комэнеч','D','известные спортсмены','hard'),
('q059','Кто установил мировой рекорд 9,58 секунды на 100 метров?','Йохан Блейк','Тайсон Гэй','Усэйн Болт','Карл Льюис','C','спортивные рекорды','easy'),
('q060','Сколько золотых олимпийских медалей выиграл Майкл Фелпс?','25','23','18','20','B','спортивные рекорды','medium'),
('q061','Какой результат показал Усэйн Болт в мировом рекорде на 200 метров?','19,19 секунды','19,32 секунды','18,99 секунды','20,01 секунды','A','спортивные рекорды','hard'),
('q062','Какая сборная выиграла чемпионат мира по футболу 2018 года?','Хорватия','Германия','Аргентина','Франция','D','футбол','medium'),
('q063','Кто забил «Руку Бога» на чемпионате мира 1986 года?','Зинедин Зидан','Роналдо','Диего Марадона','Пеле','C','футбол','hard'),
('q064','Какой игрок известен прозвищем «Король Джеймс»?','Стеф Карри','Леброн Джеймс','Майкл Джордан','Коби Брайант','B','баскетбол','medium'),
('q065','Какая команда выиграла первый чемпионат НБА в 1947 году?','Филадельфия Уорриорз','Бостон Селтикс','Лос-Анджелес Лейкерс','Нью-Йорк Никс','A','баскетбол','hard'),
('q066','Какой турнир Большого шлема играют на траве?','Ролан Гаррос','US Open','Australian Open','Уимблдон','D','теннис','medium'),
('q067','Кто выиграл первый календарный Большой шлем в мужском одиночном разряде?','Бьорн Борг','Фред Перри','Дон Бадж','Род Лейвер','C','теннис','hard'),
('q068','Кто выиграл восемь золотых медалей на Олимпиаде 2008 года?','Иан Торп','Майкл Фелпс','Марк Спитц','Райан Лохте','B','плавание','medium'),
('q069','Какая гимнастка имеет элемент «Байлз», названный в её честь?','Симона Байлз','Надя Комэнеч','Алия Мустафина','Светлана Хоркина','A','гимнастика','medium'),
('q070','Кто установил рекорд мира в прыжке в длину 8,95 м в 1991 году?','Карл Льюис','Боб Бимон','Иван Педросо','Майк Пауэлл','D','лёгкая атлетика','hard'),
('q071','Какой вид спорта называют «королевой спорта»?','Футбол','Теннис','Лёгкая атлетика','Плавание','C','история спорта','easy'),
('q072','В какой стране был создан баскетбол?','Франция','США','Канада','Англия','B','история спорта','medium'),
('q073','Кто разработал правила баскетбола в 1891 году?','Джеймс Нейсмит','Уильям Морган','Пьер де Кубертен','Эйвери Брендедж','A','история спорта','hard'),
('q074','Какой вид спорта создал Уильям Морган?','Баскетбол','Гандбол','Регби','Волейбол','D','история спорта','medium'),
('q075','В каком городе прошли летние Олимпийские игры 1964 года?','Рим','Мюнхен','Токио','Мехико','C','олимпийские виды спорта','hard'),
('q076','Какая мышца находится на задней поверхности плеча?','Грудная','Трицепс','Бицепс','Дельтовидная','B','мышцы','easy'),
('q077','Какая крупная мышца покрывает переднюю часть груди?','Большая грудная','Широчайшая','Икроножная','Камбаловидная','A','мышцы','easy'),
('q078','Какая мышца главным образом сгибает бедро?','Трицепс','Трапециевидная','Икроножная','Подвздошно-поясничная','D','мышцы','medium'),
('q079','Какая мышечная группа разгибает колено?','Икроножные','Ягодичные','Квадрицепс','Задняя поверхность бедра','C','мышцы','medium'),
('q080','Какая мышца входит во вращательную манжету плеча?','Прямая мышца живота','Надостная','Большая грудная','Широчайшая','B','мышцы','hard'),
('q081','Что измеряет пульс?','Частоту сердечных сокращений','Длину шага','Силу хвата','Рост','A','общая физическая подготовка','easy'),
('q082','Как называется снижение нагрузки в конце тренировки?','Разминка','Спринт','Старт','Заминка','D','общая физическая подготовка','easy'),
('q083','Что такое повторение в силовой тренировке?','Пауза между подходами','Неделя занятий','Одно полное выполнение движения','Вся тренировка','C','общая физическая подготовка','medium'),
('q084','Что такое подход?','Разминка','Серия повторений без длительного отдыха','Одно движение','Месяц тренировок','B','общая физическая подготовка','medium'),
('q085','Какая энергетическая система преимущественно обеспечивает очень короткое максимальное усилие?','Фосфагенная','Аэробная','Окислительная жировая','Только белковая','A','общая физическая подготовка','hard'),
('q086','Что означает аббревиатура ROM в тренировочном контексте?','Частота пульса','Масса тела','Скорость бега','Диапазон движения','D','общая физическая подготовка','hard'),
('q087','Как следует приземляться после невысокого прыжка?','Только на пятки','С задержкой дыхания','Мягко, сгибая колени','На прямые колени','C','спортивная техника','easy'),
('q088','Какой тип дыхания обычно рекомендуют при силовом повторении?','Частое поверхностное дыхание','Выдох на усилии','Не дышать весь подход','Вдох только после подхода','B','спортивная техника','medium'),
('q089','Что такое кинематическая цепь закрытого типа?','Движение с фиксированной дистальной частью','Движение без суставов','Только бег по кругу','Любое движение с весом','A','спортивная техника','hard'),
('q090','Как называется поворот у стенки кувырком в кроле?','Старт с тумбы','Финишный гребок','Скольжение','Поворот сальто','D','плавание','easy'),
('q091','Какую карточку показывает судья при удалении?','Синюю','Белую','Красную','Зелёную','C','футбол','easy'),
('q092','Как называется ведение мяча ударами об пол?','Офсайд','Дриблинг','Подача','Смэш','B','баскетбол','easy'),
('q093','Как называется удар над головой по высокому мячу?','Смэш','Слайс','Дроп-шот','Бэкхенд','A','теннис','medium'),
('q094','Какой предмет передают участники эстафеты?','Мяч','Диск','Копьё','Эстафетную палочку','D','лёгкая атлетика','medium'),
('q095','Какой снаряд используют только мужчины в спортивной гимнастике?','Разновысокие брусья','Лента','Конь с ручками','Бревно','C','гимнастика','medium'),
('q096','Какого цвета центральное кольцо олимпийского символа?','Жёлтого','Чёрного','Красного','Зелёного','B','олимпийские виды спорта','easy'),
('q097','Какой спортсмен установил рекорд 6,26 м в прыжке с шестом в 2024 году?','Арман Дюплантис','Рено Лавиллени','Сергей Бубка','Тиаго Браз','A','спортивные рекорды','medium'),
('q098','Как называется подтягивание к низкой перекладине с ногами на земле?','Выход силой','Флажок','Бёрпи','Австралийское подтягивание','D','воркаут','medium'),
('q099','Какой тип сокращения происходит при медленном опускании из подтягивания?','Изометрический','Баллистический','Эксцентрический','Концентрический','C','калистеника','hard'),
('q100','Как называется статическое удержание ног параллельно полу в упоре?','Стойка на руках','Уголок','Передний вис','Флажок','B','калистеника','medium');

CREATE INDEX cali_quiz_sessions_user_status_idx ON public.cali_quiz_sessions(user_id, status);
CREATE INDEX cali_quiz_answers_session_idx ON public.cali_quiz_answers(session_id);
CREATE INDEX cali_quiz_stats_rank_idx ON public.cali_quiz_stats(total_xp DESC, correct_answers DESC, achieved_at ASC);

CREATE OR REPLACE FUNCTION public.start_cali_quiz()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_ids text[];
  v_session public.cali_quiz_sessions;
  v_question public.cali_quiz_questions;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'Требуется вход в аккаунт'; END IF;
  UPDATE public.cali_quiz_sessions SET status = 'completed', completed_at = now()
    WHERE user_id = v_user AND status = 'active';
  SELECT array_agg(id ORDER BY random()) INTO v_ids FROM (
    (SELECT id FROM public.cali_quiz_questions WHERE difficulty = 'easy' ORDER BY random() LIMIT 4)
    UNION ALL
    (SELECT id FROM public.cali_quiz_questions WHERE difficulty = 'medium' ORDER BY random() LIMIT 3)
    UNION ALL
    (SELECT id FROM public.cali_quiz_questions WHERE difficulty = 'hard' ORDER BY random() LIMIT 3)
  ) picked;
  v_ids := (SELECT array_agg(x ORDER BY random()) FROM unnest(v_ids) x);
  INSERT INTO public.cali_quiz_sessions(user_id, question_ids) VALUES (v_user, v_ids) RETURNING * INTO v_session;
  SELECT * INTO v_question FROM public.cali_quiz_questions WHERE id = v_ids[1];
  RETURN jsonb_build_object('sessionId',v_session.id,'number',1,'total',10,'question',jsonb_build_object(
    'id',v_question.id,'question',v_question.question,'optionA',v_question.option_a,'optionB',v_question.option_b,
    'optionC',v_question.option_c,'optionD',v_question.option_d,'category',v_question.category,'difficulty',v_question.difficulty));
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_cali_quiz_answer(_session_id uuid, _question_id text, _selected_answer text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid(); v_session public.cali_quiz_sessions; v_question public.cali_quiz_questions;
  v_seconds integer; v_correct boolean; v_xp integer := 0; v_inserted uuid; v_next public.cali_quiz_questions;
  v_stats public.cali_quiz_stats;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'Требуется вход в аккаунт'; END IF;
  IF _selected_answer IS NOT NULL AND _selected_answer NOT IN ('A','B','C','D') THEN RAISE EXCEPTION 'Недопустимый ответ'; END IF;
  SELECT * INTO v_session FROM public.cali_quiz_sessions WHERE id = _session_id AND user_id = v_user FOR UPDATE;
  IF NOT FOUND OR v_session.status <> 'active' THEN RAISE EXCEPTION 'Quiz уже завершён или не найден'; END IF;
  IF v_session.current_index >= 10 OR v_session.question_ids[v_session.current_index + 1] <> _question_id THEN RAISE EXCEPTION 'Неверный порядок вопроса'; END IF;
  SELECT * INTO v_question FROM public.cali_quiz_questions WHERE id = _question_id;
  v_seconds := LEAST(20, GREATEST(0, floor(extract(epoch FROM (now() - v_session.question_started_at)))::integer));
  v_correct := _selected_answer IS NOT NULL AND _selected_answer = v_question.correct_answer AND v_seconds <= 20;
  IF v_correct THEN v_xp := CASE WHEN v_seconds <= 5 THEN 100 WHEN v_seconds <= 10 THEN 80 WHEN v_seconds <= 15 THEN 60 ELSE 40 END; END IF;
  INSERT INTO public.cali_quiz_answers(session_id,user_id,question_id,selected_answer,is_correct,xp_awarded,response_seconds)
    VALUES (_session_id,v_user,_question_id,_selected_answer,v_correct,v_xp) ON CONFLICT (session_id,question_id) DO NOTHING RETURNING id INTO v_inserted;
  IF v_inserted IS NULL THEN RAISE EXCEPTION 'Ответ на этот вопрос уже принят'; END IF;
  UPDATE public.cali_quiz_sessions SET current_index=current_index+1,total_xp=total_xp+v_xp,
    correct_answers=correct_answers+CASE WHEN v_correct THEN 1 ELSE 0 END,question_started_at=now() WHERE id=_session_id RETURNING * INTO v_session;
  IF v_session.current_index = 10 THEN
    UPDATE public.cali_quiz_sessions SET status='completed',completed_at=now() WHERE id=_session_id;
    INSERT INTO public.cali_quiz_stats(user_id,total_xp,quiz_completed,correct_answers,total_answers,achieved_at,updated_at)
      VALUES(v_user,v_session.total_xp,1,v_session.correct_answers,10,now(),now())
      ON CONFLICT(user_id) DO UPDATE SET total_xp=cali_quiz_stats.total_xp+EXCLUDED.total_xp,
        quiz_completed=cali_quiz_stats.quiz_completed+1,correct_answers=cali_quiz_stats.correct_answers+EXCLUDED.correct_answers,
        total_answers=cali_quiz_stats.total_answers+10,achieved_at=CASE WHEN cali_quiz_stats.total_xp+EXCLUDED.total_xp>cali_quiz_stats.total_xp THEN now() ELSE cali_quiz_stats.achieved_at END,updated_at=now()
      RETURNING * INTO v_stats;
    RETURN jsonb_build_object('correct',v_correct,'xp',v_xp,'completed',true,'sessionXp',v_session.total_xp,
      'sessionCorrect',v_session.correct_answers,'totalXp',v_stats.total_xp,'quizCompleted',v_stats.quiz_completed,
      'allCorrect',v_stats.correct_answers,'totalAnswers',v_stats.total_answers);
  END IF;
  SELECT * INTO v_next FROM public.cali_quiz_questions WHERE id=v_session.question_ids[v_session.current_index+1];
  RETURN jsonb_build_object('correct',v_correct,'xp',v_xp,'completed',false,'sessionXp',v_session.total_xp,
    'sessionCorrect',v_session.correct_answers,'number',v_session.current_index+1,'question',jsonb_build_object(
      'id',v_next.id,'question',v_next.question,'optionA',v_next.option_a,'optionB',v_next.option_b,
      'optionC',v_next.option_c,'optionD',v_next.option_d,'category',v_next.category,'difficulty',v_next.difficulty));
END;
$$;

CREATE OR REPLACE FUNCTION public.get_my_cali_quiz_stats()
RETURNS TABLE(total_xp integer, quiz_completed integer, correct_answers integer, total_answers integer, quiz_rank bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT s.total_xp,s.quiz_completed,s.correct_answers,s.total_answers,
    (SELECT count(*)+1 FROM public.cali_quiz_stats x WHERE (x.total_xp,x.correct_answers,-extract(epoch from x.achieved_at)) > (s.total_xp,s.correct_answers,-extract(epoch from s.achieved_at)))
  FROM public.cali_quiz_stats s WHERE s.user_id=auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_cali_quiz_leaderboard()
RETURNS TABLE(place bigint, user_id uuid, display_name text, total_xp integer, quiz_completed integer, correct_answers integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT row_number() OVER (ORDER BY s.total_xp DESC,s.correct_answers DESC,s.achieved_at ASC),s.user_id,
    COALESCE(NULLIF(trim(p.display_name),''),'Атлет'),s.total_xp,s.quiz_completed,s.correct_answers
  FROM public.cali_quiz_stats s JOIN public.profiles p ON p.user_id=s.user_id
  WHERE s.quiz_completed>0 ORDER BY s.total_xp DESC,s.correct_answers DESC,s.achieved_at ASC LIMIT 100;
$$;

REVOKE ALL ON FUNCTION public.start_cali_quiz() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.submit_cali_quiz_answer(uuid,text,text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_my_cali_quiz_stats() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_cali_quiz_leaderboard() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.start_cali_quiz() TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_cali_quiz_answer(uuid,text,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_cali_quiz_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_cali_quiz_leaderboard() TO anon, authenticated;
