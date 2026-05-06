import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import fs from "fs-extra";
import newman from "newman";

const COLLECTION_FILE = "./dummy-restapi.collection.json";
const BASE_URL = "https://dummy.restapiexample.com/api/v1";

const server = new McpServer({
  name: "dummy-postman-mcp",
  version: "1.0.0",
});

async function saveCollection(collection: any) {
  await fs.writeJson(COLLECTION_FILE, collection, { spaces: 2 });
}

function requestItem(
  name: string,
  method: string,
  url: string,
  body?: object,
  testScript?: string
) {
  const item: any = {
    name,
    request: {
      method,
      header: [
        { key: "Accept", value: "application/json" },
        { key: "Content-Type", value: "application/json" }
      ],
      url
    },
    event: []
  };

  if (body) {
    item.request.body = {
      mode: "raw",
      raw: JSON.stringify(body, null, 2),
      options: {
        raw: {
          language: "json"
        }
      }
    };
  }

  if (testScript) {
    item.event.push({
      listen: "test",
      script: {
        type: "text/javascript",
        exec: testScript.split("\n")
      }
    });
  }

  return item;
}

server.tool(
  "create_dummy_employee_collection",
  {},
  async () => {
    const collection = {
      info: {
        name: "Dummy REST API Employee Collection",
        schema:
          "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
      },
      item: [
        requestItem(
          "Get All Employees",
          "GET",
          `${BASE_URL}/employees`,
          undefined,
          `
pm.test("Status is 200", function () {
  pm.response.to.have.status(200);
});

pm.test("Response has employee array", function () {
  const json = pm.response.json();
  pm.expect(json.status).to.eql("success");
  pm.expect(json.data).to.be.an("array");
});
`
        ),

        requestItem(
          "Get Employee By ID",
          "GET",
          `${BASE_URL}/employee/1`,
          undefined,
          `
pm.test("Status is 200", function () {
  pm.response.to.have.status(200);
});

pm.test("Response has employee object", function () {
  const json = pm.response.json();
  pm.expect(json.status).to.eql("success");
  pm.expect(json.data).to.have.property("employee_name");
});
`
        ),

        requestItem(
          "Create Employee",
          "POST",
          `${BASE_URL}/create`,
          {
            name: "Rudra MCP",
            salary: "90000",
            age: "30"
          },
          `
pm.test("Status is 200", function () {
  pm.response.to.have.status(200);
});

pm.test("Employee created", function () {
  const json = pm.response.json();
  pm.expect(json.status).to.eql("success");
  pm.expect(json.data.name).to.eql("Rudra MCP");
});
`
        ),

        requestItem(
          "Update Employee",
          "PUT",
          `${BASE_URL}/update/21`,
          {
            name: "Rudra Updated",
            salary: "120000",
            age: "31"
          },
          `
pm.test("Status is 200", function () {
  pm.response.to.have.status(200);
});

pm.test("Employee updated", function () {
  const json = pm.response.json();
  pm.expect(json.status).to.eql("success");
});
`
        ),

        requestItem(
          "Delete Employee",
          "DELETE",
          `${BASE_URL}/delete/2`,
          undefined,
          `
pm.test("Status is 200", function () {
  pm.response.to.have.status(200);
});

pm.test("Employee deleted", function () {
  const json = pm.response.json();
  pm.expect(json.status).to.eql("success");
});
`
        )
      ]
    };

    await saveCollection(collection);

    return {
      content: [
        {
          type: "text",
          text: `Created Postman collection: ${COLLECTION_FILE}`
        }
      ]
    };
  }
);

server.tool(
  "run_dummy_employee_collection",
  {},
  async () => {
    return new Promise((resolve) => {
      newman.run(
        {
          collection: COLLECTION_FILE,
          reporters: "cli"
        },
        (err, summary) => {
          if (err) {
            resolve({
              content: [{ type: "text", text: `Run failed: ${err.message}` }]
            });
            return;
          }

          resolve({
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  {
                    requests: summary.run.stats.requests,
                    assertions: summary.run.stats.assertions,
                    failures: summary.run.failures.map((f: any) => ({
                      request: f.source?.name,
                      error: f.error?.message
                    }))
                  },
                  null,
                  2
                )
              }
            ]
          });
        }
      );
    });
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Failed to start MCP server:", error);
  process.exit(1);
});
