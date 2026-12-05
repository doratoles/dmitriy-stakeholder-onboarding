# Stakeholder Engagement Tracker

Веб-застосунок для моніторингу, категоризації та обліку взаємодій зі стейкхолдерами проєктів. Побудований на базі **Laravel 12.74**, **Inertia.js**, **React 19**, **TypeScript** та **MySQL**.

---

## 1. Prerequisites & Versions

- **PHP:** `^8.5.5` (з розширеннями `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `curl`, `bcmath`)
- **Composer:** `^2.8`
- **Node.js:** `^22.0` (LTS)
- **NPM:** `^10.0`
- **MySQL / MariaDB:** `^8.0` (або `10.6+`)

---

## 2. Setup commands
composer install  
php artisan serve  
npm install  
npm run dev  

## 3. Clean-Clone Flow
git clone -b learn/STU-262-final-fullstack-project https://github.com/doratoles/dmitriy-stakeholder-onboarding  
cd dmitriy-stakeholder-onboarding/apps/final-project  

composer install  
npm install  

Переіменувати .env.example на .env та внести зміни:  
DB_CONNECTION=mysql  
DB_HOST=127.0.0.1  
DB_PORT=3306  
DB_DATABASE=stakeholder_tracker  
DB_USERNAME=root  
DB_PASSWORD=  

php artisan key:generate  

Створіть БД в MySQL  
mysql -u root -e "CREATE DATABASE IF NOT EXISTS stakeholder_tracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"  

php artisan migrate:fresh --seed  

php artisan serve  
npm run dev  

Відкрийте веб-застосунок у браузері за адресою: http://localhost:8000  

Сідер бази даних автоматично створює два тестові акаунти з попередньо заповненими даними:  
Звичайний користувач - manager@tracker.test, пароль: password123  
Адмін - admin@tracker.test, пароль: password123  

Виконання команд в apps/final-project для перевірки онлайну власника стейкхолдера та зміни статусу стейкхолдерів з активного на архівний якщо власник офлайн більше 5 хвилин:  

Одноразова перевірка в dev розробці - php artisan stakeholders:sync-activity  
Для prod на сервері - php artisan schedule:work.  
Schedule спрацьовує кожну хвилину, для реального проэкту показник спрацювання schedule та показник часу офлайн власника можна змінити  