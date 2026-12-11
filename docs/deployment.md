# QuizMaster Production Deployment Guide

This guide explains how to deploy QuizMaster using a production WSGI server, configure environment variables, connect a MySQL database, and apply basic production security practices.

## 1. Prerequisites

Before deployment, make sure you have:

- Python 3.11 or newer
- Git
- A MySQL server (if using MySQL)
- A Linux server or hosting environment
- A virtual environment for Python dependencies

## 2. Clone the Repository

Clone your QuizMaster repository:

```bash
git clone YOUR_REPOSITORY_URL
cd QuizMaster
```

Create and activate a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install project dependencies:

```bash
pip install -r requirements.txt
```

## 3. Configure Environment Variables

QuizMaster loads environment variables using `python-dotenv`.

Create a `.env` file in the project root directory. You can use `.env.example` as a starting point.

Example configuration:

```env
FLASK_DEBUG=0

# SQLite (default)
# DATABASE_URL=sqlite:///quizmaster.db

# MySQL configuration
DATABASE_URL=mysql+pymysql://username:password@localhost/quizmaster

# Quiz submission rate limit
SUBMIT_RATE_LIMIT=10 per minute

# Rate-limit storage
RATELIMIT_STORAGE_URI=redis://127.0.0.1:6379/0
```

The application supports the following environment variables:

| Variable | Purpose | Default |
|---|---|---|
| DATABASE_URL | Database connection URL | SQLite |
| FLASK_DEBUG | Enables or disables Flask debug mode | 0 |
| SUBMIT_RATE_LIMIT | Quiz submission rate limit | 10 per minute |
| RATELIMIT_STORAGE_URI | Rate-limit storage backend | memory:// |

Never commit your production `.env` file or expose database credentials.

## 4. MySQL Database Configuration

QuizMaster uses SQLite by default. For production deployments, MySQL can be configured through SQLAlchemy.

### Step 1: Install the MySQL driver

```bash
pip install PyMySQL
```

### Step 2: Create a MySQL database

Log in to MySQL and execute:

```sql
CREATE DATABASE quizmaster;
```

Create a dedicated database user and grant access to the application database.

### Step 3: Configure the database URL

Add the following to your `.env` file:

```env
DATABASE_URL=mysql+pymysql://username:password@localhost/quizmaster
```

Replace `username` and `password` with your MySQL credentials.

If your password contains special URL characters, URL-encode them before placing it in the connection URL.

The application uses `DATABASE_URL` to configure SQLAlchemy. If it is not provided, SQLite is used.

The application currently creates database tables and loads seed data when its application factory initializes.

## 5. Production WSGI Server Setup

Flask's built-in development server should not be used for production.

QuizMaster exposes its Flask application through `run.py`, making it compatible with Gunicorn.

### Step 1: Install Gunicorn

```bash
pip install gunicorn
```

### Step 2: Start the application

Run:

```bash
gunicorn --workers 2 --bind 127.0.0.1:8000 run:app
```

Explanation:

- `gunicorn`: Starts the production WSGI server.
- `--workers 2`: Starts two worker processes.
- `--bind 127.0.0.1:8000`: Listens locally on port 8000.
- `run:app`: Imports the `app` object from `run.py`.

Gunicorn is intended for Unix-like production environments and is not the recommended server for native Windows deployment.

For public access, place a reverse proxy such as Nginx in front of Gunicorn and configure HTTPS.

## 6. Rate Limiting in Production

QuizMaster uses Flask-Limiter to restrict quiz submissions.

The default rate-limit storage is:

```env
RATELIMIT_STORAGE_URI=memory://
```

In a multi-worker production environment, in-memory storage is not shared between workers.

For production, use a shared Redis instance:

```env
RATELIMIT_STORAGE_URI=redis://127.0.0.1:6379/0
```

Install the Redis storage support if required:

```bash
pip install "Flask-Limiter[redis]"
```

Make sure Redis is running and accessible to the application.

## 7. Security Considerations

Follow these practices before exposing QuizMaster to the internet:

- Keep `FLASK_DEBUG=0` in production.
- Never expose the Flask development server publicly.
- Store database credentials and configuration in environment variables.
- Never commit `.env` files or passwords to GitHub.
- Use HTTPS through a properly configured reverse proxy.
- Restrict database access to trusted application hosts.
- Use a dedicated MySQL user with only the permissions the application needs.
- Keep Python packages and server software updated.
- Configure regular database backups.
- Use a shared rate-limit backend such as Redis when running multiple workers.

## 8. Deployment Checklist

Before making QuizMaster publicly available, verify:

- [ ] Python dependencies are installed.
- [ ] Production environment variables are configured.
- [ ] MySQL connection works, if MySQL is used.
- [ ] Flask debug mode is disabled.
- [ ] Gunicorn starts the application successfully.
- [ ] Redis is configured if shared rate-limit storage is required.
- [ ] HTTPS is enabled through a reverse proxy.
- [ ] Database credentials are protected.
- [ ] Application functionality has been tested.

## 9. Troubleshooting

**Gunicorn command not found**

Install Gunicorn inside the active virtual environment:

```bash
pip install gunicorn
```

**MySQL driver error**

Install PyMySQL:

```bash
pip install PyMySQL
```

**Database connection error**

Check the `DATABASE_URL`, MySQL credentials, database name, and server availability.

**Port already in use**

Choose another available port in the Gunicorn bind configuration.

**Rate-limit storage connection error**

Check that Redis is running and that `RATELIMIT_STORAGE_URI` contains the correct connection URL.

---

For general installation and local development instructions, see the [QuizMaster README](../README.md).