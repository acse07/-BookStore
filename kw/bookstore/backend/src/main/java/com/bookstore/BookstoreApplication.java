package com.bookstore;

import com.bookstore.entity.Book;
import com.bookstore.entity.Category;
import com.bookstore.entity.User;
import com.bookstore.repository.BookRepository;
import com.bookstore.repository.CategoryRepository;
import com.bookstore.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;

@SpringBootApplication
public class BookstoreApplication {

    public static void main(String[] args) {
        SpringApplication.run(BookstoreApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedData(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            CategoryRepository categoryRepository,
            BookRepository bookRepository) {
        return args -> {
            if (!userRepository.existsByEmail("admin@bookstore.com")) {
                User admin = new User();
                admin.setEmail("admin@bookstore.com");
                admin.setPasswordHash(passwordEncoder.encode("password"));
                admin.setFirstName("Admin");
                admin.setLastName("User");
                admin.setRole("ADMIN");
                userRepository.save(admin);
            }

            String[] categoryNames = {
                    "Фантастика",
                    "Классика",
                    "Детективы",
                    "IT и Наука",
                    "Психология",
                    "Бизнес",
                    "История",
                    "Философия"
            };
            String[] categoryDescriptions = {
                    "Научная фантастика, фэнтези и утопии",
                    "Классическая литература мировых авторов",
                    "Детективы, триллеры и криминальные романы",
                    "Программирование, наука и технологии",
                    "Психология, саморазвитие и мотивация",
                    "Бизнес, финансы и предпринимательство",
                    "Историческая литература и документалистика",
                    "Философия и мировоззрение"
            };

            for (int i = 0; i < categoryNames.length; i++) {
                String name = categoryNames[i];
                if (categoryRepository.findAll().stream().noneMatch(c -> c.getName().equals(name))) {
                    Category cat = new Category();
                    cat.setName(name);
                    cat.setDescription(categoryDescriptions[i]);
                    categoryRepository.save(cat);
                }
            }

            if (bookRepository.count() > 0) {
                return;
            }

            record Seed(String title, String author, String isbn, BigDecimal price, int stock,
                        String categoryName, String description) {
            }

            Seed[] seeds = new Seed[]{
                    new Seed("1984", "George Orwell", "9780451524935", new BigDecimal("11.99"), 50,
                            "Фантастика",
                            "Антиутopia о тотальном государстве и контроле над мыслью."),
                    new Seed("Мастер и Маргарита", "М. Булгаков", "9785170062524", new BigDecimal("14.90"), 32,
                            "Классика",
                            "Культовый роман на стыке сатиры, фантастики и философии."),
                    new Seed("Чистый код", "Robert Martin", "9780132350884", new BigDecimal("41.99"), 18,
                            "IT и Наука",
                            "Рекомендации по поддерживаемости и качеству кода."),
                    new Seed("Sapiens", "Yuval Harari", "9780062316097", new BigDecimal("21.50"), 40,
                            "История",
                            "Краткая история человечества — от охотников до технологий."),
                    new Seed("Дюна", "Frank Herbert", "9780441172719", new BigDecimal("18.75"), 25,
                            "Фантастика",
                            "Эпическая история дома Атрейдес на планете Арракис."),
                    new Seed("Преступление и наказание", "Ф. Достоевский", "9780140449136", new BigDecimal("12.90"), 44,
                            "Классика",
                            "Психологическая драма о совести и искуплении."),
                    new Seed("О дивный новый мир", "Aldous Huxley", "9780060850524", new BigDecimal("13.49"), 30,
                            "Фантастика",
                            "Социальное прогнозирование технократической утопии."),
                    new Seed("Убить пересмешника", "Harper Lee", "9780060935467", new BigDecimal("14.49"), 28,
                            "Классика",
                            "Рассказ о справедливости и человечности на Юге США."),
                    new Seed("Сфера", "Michael Crichton", "9780345564311", new BigDecimal("10.95"), 20,
                            "Детективы",
                            "Научная фантастика и триллер о подводной экспедиции."),
                    new Seed("Грокаем алгоритмы", "Aditya Bhargava", "9781617292231", new BigDecimal("36.90"), 15,
                            "IT и Наука",
                            "Иллюстрированное введение в алгоритмы для практики."),
                    new Seed("Паттерны проектирования", "GoF", "9780201633612", new BigDecimal("44.75"), 10,
                            "IT и Наука",
                            "Классический каталог шаблонов ООП."),
                    new Seed("Думай медленно", "Daniel Kahneman", "9780374533557", new BigDecimal("19.95"), 22,
                            "Психология",
                            "Системы мышления: интуитивная и рациональная."),
                    new Seed("Сила воли", "Kelly McGonigal", "9780399164923", new BigDecimal("16.49"), 19,
                            "Психология",
                            "Практические способы тренировать самоконтроль."),
                    new Seed("Психология влияния", "Robert Cialdini", "9780061241895", new BigDecimal("17.25"), 24,
                            "Психология",
                            "Принципы убеждения и социальных норм."),
                    new Seed("Богатый папа, бедный папа", "Robert Kiyosaki", "9781612680194", new BigDecimal("15.95"), 34,
                            "Бизнес",
                            "Различие финансового мышления и инвестирования."),
                    new Seed("Сначала главное", "Greg McKeown", "9780804137386", new BigDecimal("18.75"), 16,
                            "Бизнес",
                            "Подход Essentialism к приоритетам и времени."),
                    new Seed("Искусство войны", "Sun Tzu", "9780140439199", new BigDecimal("8.49"), 60,
                            "Бизнес",
                            "Стратегия и тактика в древнекитайском трактате."),
                    new Seed("Краткая история времени", "Stephen Hawking", "9780553380163", new BigDecimal("17.09"), 26,
                            "IT и Наука",
                            "Космология и природа пространства-времени."),
                    new Seed("Космос", "Carl Sagan", "9780345539435", new BigDecimal("15.89"), 12,
                            "Фантастика",
                            "Публицистическая наука о Вселенной и нашей роли в ней."),
                    new Seed("Код да Винчи", "Dan Brown", "9780307277671", new BigDecimal("13.79"), 45,
                            "Детективы",
                            "Мистический детектив вокруг сект и истории искусства."),
                    new Seed("Шерлок Холмс — полное собрание", "Arthur Conan Doyle", "9781853268960", new BigDecimal("22.59"), 21,
                            "Детективы",
                            "Классика британского детективного рассказа."),
                    new Seed("Навигатор галактики", "Douglas Adams", "9780345391803", new BigDecimal("9.99"), 35,
                            "Фантастика",
                            "Сатирических путешествие через космос."),
                    new Seed("Медитации", "Marcus Aurelius", "9780140449334", new BigDecimal("9.89"), 33,
                            "Философия",
                            "Записки императора-стоика."),
                    new Seed("Так говорил Заратустра", "Friedrich Nietzsche", "9780140441185", new BigDecimal("11.25"), 27,
                            "Философия",
                            "Экспериментальный философский текст."),
                    new Seed("Падение Константинополя", "Steven Runciman", "9781107604695", new BigDecimal("24.89"), 8,
                            "История",
                            "Документальное описание ключевых событий XIV–XV вв."),
                    new Seed("Одиссея", "Гомер", "9780393089059", new BigDecimal("16.79"), 30,
                            "Классика",
                            "Поэма о морских странствиях и возвращении."),
                    new Seed("Война миров", "H.G. Wells", "9780141441030", new BigDecimal("10.79"), 18,
                            "Фантастика",
                            "Классический научно-фантастический инвазионный роман."),
                    new Seed("Проектирование API", "M. Hofmann", "9781617296291", new BigDecimal("39.89"), 11,
                            "IT и Наука",
                            "Практика проектирования устойчивых интерфейсов."),
                    new Seed("Собор Парижской Богоматери", "Victor Hugo", "9780451529835", new BigDecimal("14.56"), 19,
                            "Классика",
                            "Роман средневекового Парижа и искупления."),
                    new Seed("Пикник на обочине", "Стругацкие", "9785961415284", new BigDecimal("12.79"), 14,
                            "Фантастика",
                            "Проводник через Зону странных явлений."),
                    new Seed("Почему у нас есть права?", "Jonathan Glover", "9780140288995", new BigDecimal("18.96"), 9,
                            "Философия",
                            "Этика в современном контексте."),
                    new Seed("Предсказуемая иррациональность", "Dan Ariely", "9780062352747", new BigDecimal("15.76"), 20,
                            "Психология",
                            "Скрытые силы, формирующие наши решения."),
                    new Seed("Бирюзовые компании", "Frederic Laloux", "9782960133509", new BigDecimal("27.91"), 13,
                            "Бизнес",
                            "Эволюция организаций и самоуправление."),
                    new Seed("Стальная крыса", "Harry Harrison", "9780765318953", new BigDecimal("11.76"), 16,
                            "Фантастика",
                            "Серия о авантюрном налётчике в космосе."),
                    new Seed("Java Concurrency на практике", "Goetz et al.", "9780321349601", new BigDecimal("48.71"), 6,
                            "IT и Наука",
                            "Параллелизм и потокобезопасность в JVM."),
                    new Seed("Молчание ягнят", "Thomas Harris", "9780312938255", new BigDecimal("14.91"), 23,
                            "Детективы",
                            "Психологический триллер с профайлером ФБР."),
                    new Seed("Машина времени", "H.G. Wells", "9780141439491", new BigDecimal("8.93"), 28,
                            "Фантастика",
                            "Путешествие в далёкое будущее человечества.")
            };

            for (Seed s : seeds) {
                Category cat = categoryRepository.findByName(s.categoryName())
                        .orElseThrow(() -> new IllegalStateException("Category missing: " + s.categoryName()));
                Book b = new Book();
                b.setCategory(cat);
                b.setTitle(s.title());
                b.setAuthor(s.author());
                b.setIsbn(s.isbn());
                b.setPrice(s.price());
                b.setStockQuantity(s.stock());
                b.setDescription(s.description());
                b.setCoverImageUrl(null);
                bookRepository.save(b);
            }
        };
    }
}
