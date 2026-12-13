# Etrigan 3.0

### Pre-Requisites
- If you have `linux`, ignore this section. you are above this :)

- Node
    - Windows: https://nodejs.org/en/download
    - Mac: https://nodejs.org/en/download
    - Check `node -v` and `npm -v` after that to ensure that it is installed correctly
    - Ensure PATH variable is correctly defined (Search env in Windows Search .zshrc/.bashrc on Mac)

- Python (Required for MySQL and some npm packages)
    - https://www.python.org/downloads/

- MySQL
    - Windows: https://dev.mysql.com/downloads/installer/ (https://dev.mysql.com/downloads/installer/)
    - Mac: https://dev.mysql.com/downloads/mysql/ (mysql-8.2.0-macos13-arm64.dmg)
    - Ensure PATH variable is correctly defined (Search env in Windows Search .zshrc/.bashrc on Mac)

- NVM (Optional for Mac/Linux)
    - https://github.com/nvm-sh/nvm

- MySQL Workbench (Optional, unless you love CLI)
    - https://dev.mysql.com/downloads/workbench/

- DBeaver (Optional, for people who don't want to write much)
    - https://dbeaver.io/download/

### Setting and Running the project

- Run `npm install`
- Wait a bit...
- Create a database on your local mysql server 
    ```CREATE DATABASE etrigan;```
- Update the secrets in `.env` file
- Run migrations if not already (to create tables in your local db)
    ```npx knex migrate:latest```
- Create dummy data if necessary
- Run `npm run dev` to start both client and server
- Run `npm run dev:server` to start only server and `npm run dev:client` to start only client
- It works?

### Building and Running the project

- Run `npm build`
- Wait...
- Run `npm start`
- It works?

### Deploying the Project

- Work in Progress