# REST API Postman Collection with TypeScript MCP Server

This project uses a TypeScript MCP server to create and run a Postman collection for the Dummy REST API employee endpoints. The MCP server writes a Postman collection JSON file and can also execute it locally using Newman.

The generated collection includes requests for getting all employees, getting one employee by ID, creating an employee, updating an employee, and deleting an employee.

## 1. Software Required

Install the following software before setting up the project:

1. Node.js 18 or later
2. npm, which is installed with Node.js
3. Postman, optional, for importing and viewing the collection manually
4. Newman, installed through this project's npm dependencies
5. An MCP-compatible client, optional, for running the MCP tools from a client UI

Check Node.js and npm:

```bash
node --version
npm --version
```

## 2. Project Files

The main files are:

```text
src/server.ts
package.json
package-lock.json
dummy-restapi.collection.json
```

`src/server.ts` is the TypeScript MCP server file. It exposes two MCP tools:

```text
create_dummy_employee_collection
run_dummy_employee_collection
```

The output collection file is:

```text
dummy-restapi.collection.json
```

## 3. Local Setup Steps

Follow these steps in order from a terminal.

1. Open the project folder:

```bash
cd /Users/trudra/Downloads/PostmanAPI
```

2. Install project dependencies:

```bash
npm install
```

3. Confirm the TypeScript MCP server can start:

```bash
npm start
```

The server runs over stdio for MCP clients. If you start it manually in a terminal, it may wait for MCP input and then exit when stdin closes.

## 4. MCP Server Setup

The MCP server is implemented in TypeScript here:

```text
src/server.ts
```

The server uses:

```text
@modelcontextprotocol/sdk
tsx
fs-extra
newman
```

To start the MCP server locally:

```bash
npm start
```

If your MCP client supports a server configuration file, add this project as an MCP server using this pattern:

```json
{
  "mcpServers": {
    "dummy-postman-mcp": {
      "command": "npm",
      "args": ["start"],
      "cwd": "/Users/trudra/Downloads/PostmanAPI"
    }
  }
}
```

After connecting the MCP server, run the MCP tool:

```text
create_dummy_employee_collection
```

This creates:

```text
dummy-restapi.collection.json
```

To run the collection through the MCP server, run the MCP tool:

```text
run_dummy_employee_collection
```

## 5. Create the Postman Collection File

The collection can be created by running the MCP tool:

```text
create_dummy_employee_collection
```

The tool writes this file in the project root:

```text
dummy-restapi.collection.json
```

If the file already exists, the tool overwrites it with the latest generated collection from `src/server.ts`.

## 6. Execute the Collection File with Newman

Run the collection directly from the terminal:

```bash
npx newman run dummy-restapi.collection.json
```

If the public API returns rate-limit errors, retry with a delay between requests:

```bash
npx newman run dummy-restapi.collection.json --delay-request 3000
```

The collection can also be executed through the MCP tool:

```text
run_dummy_employee_collection
```

## 7. Import the Collection in Postman

To inspect or run the collection in Postman:

1. Open Postman.
2. Select Import.
3. Choose the file:

```text
dummy-restapi.collection.json
```

4. Import the collection.
5. Run individual requests or use the Collection Runner.

## 8. API Endpoints Included

The collection uses this base URL:

```text
https://dummy.restapiexample.com/api/v1
```

Included requests:

```text
GET    /employees
GET    /employee/1
POST   /create
PUT    /update/21
DELETE /delete/2
```

## 9. Expected Output

When the collection is created successfully, this file should exist:

```text
dummy-restapi.collection.json
```

When the collection is executed successfully, Newman prints a summary showing:

```text
requests executed
test scripts executed
assertions executed
failures, if any
response time summary
```

The Dummy REST API is a public API and may return `429 Too Many Requests` if it is rate-limiting traffic. In that case, wait a few minutes or rerun Newman with `--delay-request`.

## 10. Useful Commands

Install dependencies:

```bash
npm install
```

Start the TypeScript MCP server:

```bash
npm start
```

Create the collection through MCP:

```text
create_dummy_employee_collection
```

Run the collection through MCP:

```text
run_dummy_employee_collection
```

Run the collection from terminal:

```bash
npx newman run dummy-restapi.collection.json
```

Run with delay to reduce rate-limit failures:

```bash
npx newman run dummy-restapi.collection.json --delay-request 3000
```

Validate the collection JSON file:

```bash
node -e "const c=require('./dummy-restapi.collection.json'); console.log(c.info.name); console.log(c.item.length + ' requests');"
```
