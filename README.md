# Support Sheet

Support Sheet is a full-stack keyword-to-text lookup app.

Users can create private text entries with keywords and aliases, then search and copy the saved text whenever needed.

## Live App

Use the deployed site here:

**https://support-sheet.vercel.app**

Create an account, log in, add entries, and search using keywords or aliases.

## Features

* Registration and login
* Private entries for each user
* Keyword and alias search
* Exact and partial matches
* Copy saved text

## Tech Stack

* Next.js
* TypeScript
* Node.js
* Express
* MySQL
* Argon2
* JWT

## Run Locally

### 1. Clone and install

```bash
git clone https://github.com/diarxharavina/support-sheet
cd support-sheet

cd client
npm install

cd ../server
npm install
```

### 2. Create the database

Open MySQL:

```bash
mysql -u root
```

Then run:

```sql
CREATE DATABASE support_sheet;
USE support_sheet;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE entries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  keyword VARCHAR(255) NOT NULL,
  text_content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE (user_id, keyword)
);

CREATE TABLE entry_aliases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  entry_id INT NOT NULL,
  alias VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (entry_id) REFERENCES entries(id) ON DELETE CASCADE,
  UNIQUE (entry_id, alias)
);
```

### 3. Backend environment

Create `server/.env`:

```env
PORT=3001

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=support_sheet

JWT_SECRET=your_generated_secret
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

Generate a JWT secret:

```bash
openssl rand -base64 48
```

### 4. Frontend environment

Create `client/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 5. Start the app

Backend:

```bash
cd server
npm run dev
```

Frontend:

```bash
cd client
npm run dev
```

Open:

```text
http://localhost:3000
```

## Deployment

* Frontend: Vercel
* Backend: Railway
* Database: Railway MySQL

## License

Created for work and learning purposes.
