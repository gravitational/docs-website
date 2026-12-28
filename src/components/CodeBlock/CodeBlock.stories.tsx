import type { Meta, StoryObj } from "@storybook/react-webpack5";
import { userEvent, within } from "storybook/test";
import { expect } from "storybook/test";
import CodeBlock from "./CodeBlock";
import { replaceClipboardWithCopyBuffer } from "/src/utils/clipboard";
import { VarsProvider } from "/src/components/Variables";

const meta: Meta<typeof CodeBlock> = {
  title: "components/CodeBlock",
  component: CodeBlock,
};

export default meta;
type Story = StoryObj<typeof CodeBlock>;

export const InitialState: Story = {
  render: () => (
    <CodeBlock>{`$ tsh login --proxy=example.teleport.sh`}</CodeBlock>
  ),
};

export const CommandParsingAndCopying: Story = {
  render: () => (
    <CodeBlock>{`
$ tsh app config --format=uri
# https://grafana-root.gravitational.io:3080

$ tsh app config --format=uri
# it's bash lang

$ curl \\
  --cacert /Users/alice/.tsh/keys/teleport.example.com/certs.pem \\
  --cert /Users/alice/.tsh/keys/teleport.example.com/alice-app/cluster-name/grafana-x509.pem \\
  --key /Users/alice/.tsh/keys/teleport.example.com/alice \\
  https://grafana.teleport.example.com:3080

$ cat > api-role.yaml <<ENDOFMESSAGE
kind: role
metadata:
  name: api-role
spec:
  allow:
    rules:
      - resources: ['role']
        verbs: ['read']
  deny:
    node_labels:
      '*': '*'
version: v3
ENDOFMESSAGE

$ cat > api-role.yaml << ENDOFMESSAGE > aws-issuer.yaml
kind: role
metadata:
  name: api-role
spec:
  allow:
    rules:
      - resources: ['role']
        verbs: ['read']
  deny:
    node_labels:
      '*': '*'
version: v3
ENDOFMESSAGE
`}</CodeBlock>
  ),
  play: async ({ canvasElement, step }) => {
    replaceClipboardWithCopyBuffer();
    const canvas = within(canvasElement);
    const commands = canvas.getAllByTestId("copy-button");
    expect(commands).toHaveLength(5);

    await step("Copy separate commands", async () => {
      await userEvent.click(commands[0]);
      expect(navigator.clipboard.readText()).toBe(
        "tsh app config --format=uri",
      );
      await userEvent.click(commands[1]);
      expect(navigator.clipboard.readText()).toBe(
        "tsh app config --format=uri",
      );
    });

    await step("Copy a continued multiline command", async () => {
      await userEvent.click(commands[2]);
      expect(navigator.clipboard.readText()).toBe(
        "curl \\\n  --cacert /Users/alice/.tsh/keys/teleport.example.com/certs.pem \\\n  --cert /Users/alice/.tsh/keys/teleport.example.com/alice-app/cluster-name/grafana-x509.pem \\\n  --key /Users/alice/.tsh/keys/teleport.example.com/alice \\\n  https://grafana.teleport.example.com:3080",
      );
    });

    await step("Copy heredocs in both supported forms", async () => {
      await userEvent.click(commands[3]);
      expect(navigator.clipboard.readText()).toBe(
        "cat > api-role.yaml <<ENDOFMESSAGE\nkind: role\nmetadata:\n  name: api-role\nspec:\n  allow:\n    rules:\n      - resources: ['role']\n        verbs: ['read']\n  deny:\n    node_labels:\n      '*': '*'\nversion: v3\nENDOFMESSAGE",
      );
      await userEvent.click(commands[4]);
      expect(navigator.clipboard.readText()).toBe(
        "cat > api-role.yaml << ENDOFMESSAGE > aws-issuer.yaml\nkind: role\nmetadata:\n  name: api-role\nspec:\n  allow:\n    rules:\n      - resources: ['role']\n        verbs: ['read']\n  deny:\n    node_labels:\n      '*': '*'\nversion: v3\nENDOFMESSAGE",
      );
    });
  },
};

export const VariableEditingAndCopying: Story = {
  render: () => (
    <VarsProvider>
      <CodeBlock>{`
$ docker pull <Var name="folder" /> quay.io/gravitational/teleport:9 <Var name="domain name" isGlobal />

$ tctl create <<EOF
kind: <Var name="role" />
version: v3
metadata:
  <Var name="field" />: <Var name="domain name" description="super domain name" isGlobal />
EOF

$ aws iam create-policy --policy-name <Var name="kube-iam-policy" />
# some comment
"PolicyName": "<Var name="kube-iam-policy" />"
`}</CodeBlock>
    </VarsProvider>
  ),
  play: async ({ canvasElement, step }) => {
    replaceClipboardWithCopyBuffer();
    const canvas = within(canvasElement);
    const commands = canvas.getAllByTestId("copy-button");
    expect(commands).toHaveLength(3);

    await step("Fill in command variables", async () => {
      await userEvent.type(
        canvas.getByPlaceholderText("folder"),
        "folder-name",
      );
      await userEvent.type(
        canvas.getAllByPlaceholderText("domain name")[0],
        "example.com",
      );
      await userEvent.type(canvas.getByPlaceholderText("role"), "access");
      await userEvent.type(canvas.getByPlaceholderText("field"), "name");
      await userEvent.type(
        canvas.getAllByPlaceholderText("kube-iam-policy")[0],
        "my-policy",
      );
      expect(canvas.getAllByDisplayValue("my-policy")).toHaveLength(2);
    });

    await step("Copy variables in a single-line command", async () => {
      await userEvent.click(commands[0]);
      expect(navigator.clipboard.readText()).toBe(
        "docker pull folder-name quay.io/gravitational/teleport:9 example.com",
      );
    });

    await step("Copy variables in a heredoc command", async () => {
      await userEvent.click(commands[1]);
      expect(navigator.clipboard.readText()).toBe(
        "tctl create <<EOF\nkind: access\nversion: v3\nmetadata:\n  name: example.com\nEOF",
      );
    });

    await step("Copy a command with variable output", async () => {
      await userEvent.click(commands[2]);
      expect(navigator.clipboard.readText()).toBe(
        "aws iam create-policy --policy-name my-policy",
      );
      await userEvent.click(canvas.getByTestId("copy-button-all"));
      expect(navigator.clipboard.readText()).toBe(
        "docker pull folder-name quay.io/gravitational/teleport:9 example.com\ntctl create <<EOF\nkind: access\nversion: v3\nmetadata:\n  name: example.com\nEOF\naws iam create-policy --policy-name my-policy",
      );
    });
  },
};

export const VariablesInAYamlCodeBlock: Story = {
  render: () => (
    <VarsProvider>
      <CodeBlock language="yaml">{`
kind: role
metadata:
  name: <Var name="role-name" />
spec:
  allow:
    logins:
      - <Var name="login" />
`}</CodeBlock>
    </VarsProvider>
  ),
  play: async ({ canvasElement, step }) => {
    replaceClipboardWithCopyBuffer();
    const canvas = within(canvasElement);
    await step("Enter YAML variable values", async () => {
      await userEvent.type(
        canvas.getByPlaceholderText("role-name"),
        "billing-admin",
      );
      await userEvent.type(canvas.getByPlaceholderText("login"), "alice");
    });

    await step("Copy the highlighted YAML", async () => {
      await userEvent.click(canvas.getByTestId("copy-button-all"));
      expect(navigator.clipboard.readText()).toBe(
        "kind: role\nmetadata:\n  name: billing-admin\nspec:\n  allow:\n    logins:\n      - alice\n",
      );
    });
  },
};
