import Head from "@docusaurus/Head";
import OriginalMDXComponents from "@theme-original/MDXComponents";
import Admonition from "@theme/Admonition";
import DocCardList from "@theme/DocCardList";
import type { MDXComponentsObject } from "@theme/MDXComponents";
import MDXA from "@theme/MDXComponents/A";
import { default as Code, CodeLine } from "@theme/MDXComponents/Code";
import MDXDetails from "@theme/MDXComponents/Details";
import MDXHeading from "@theme/MDXComponents/Heading";
import MDXImg from "@theme/MDXComponents/Img";
import MDXLi from "@theme/MDXComponents/Li";
import MDXPre from "@theme/MDXComponents/Pre";
import MDXUl from "@theme/MDXComponents/Ul";
import Mermaid from "@theme/Mermaid";
import TabItem from "@theme/TabItem";
import Tabs from "@theme/Tabs";
import { type ComponentProps } from "react";
import Checklist, {
  ChecklistItem,
  ChecklistStep,
} from "/src/components/Checklist";
import Checkpoint from "/src/components/Checkpoint";
import CodeBlock from "/src/components/CodeBlock";
import Command, { CommandComment, CommandLine } from "/src/components/Command";
import EnterpriseFeatureBadge from "/src/components/EnterpriseFeatureBadge";
import Icon from "/src/components/Icon";
import Snippet from "/src/components/Snippet";
import ThumbsFeedback from "/src/components/ThumbsFeedback";
import Tile from "/src/components/Tile";
import TileGrid from "/src/components/TileGrid";
import { Var } from "/src/components/Variables";
import EnterpriseFeatureCallout from "/src/components/EnterpriseFeatureCallout";
import { ChangelogLink } from "/src/components/ChangelogLink";
import InlineCTA from "/src/components/InlineCTA/InlineCTA";
import EnterpriseFeatureWidget from "@site/src/components/EnterpriseFeatureWidget/EnterpriseFeatureWidget";
import Callout from "@site/src/components/Callout";
import FAQSection from "@site/src/components/FAQSection";
import SkillsTable from "@site/src/components/SkillsTable/SkillsTable";
import SkillsBanner from "@site/src/components/SkillsBanner/SkillsBanner";
import { withLinkTarget } from "@site/src/components/Checklist/LinkTarget";

const MDXComponents: MDXComponentsObject = {
  ...OriginalMDXComponents,
  Details: MDXDetails,
  DocCardList: DocCardList,
  ChangelogLink,
  Head,
  Icon,
  TabItem,
  Tabs,
  Tile,
  TileGrid,
  a: withLinkTarget(MDXA),
  Admonition,
  code: Code,
  codeline: CodeLine,
  command: Command,
  commandcomment: CommandComment,
  commandline: CommandLine,
  CodeBlock,
  details: MDXDetails, // For MD mode support, see https://github.com/facebook/docusaurus/issues/9092#issuecomment-1602902274
  h1: (props: ComponentProps<"h1">) => <MDXHeading as="h1" {...props} />,
  h2: (props: ComponentProps<"h2">) => <MDXHeading as="h2" {...props} />,
  h3: (props: ComponentProps<"h3">) => <MDXHeading as="h3" {...props} />,
  h4: (props: ComponentProps<"h4">) => <MDXHeading as="h4" {...props} />,
  h5: (props: ComponentProps<"h5">) => <MDXHeading as="h5" {...props} />,
  h6: (props: ComponentProps<"h6">) => <MDXHeading as="h6" {...props} />,
  img: MDXImg,
  li: MDXLi,
  mermaid: Mermaid,
  pre: MDXPre,
  snippet: Snippet,
  ul: MDXUl,
  Var: (props) => <Var {...props} />, // needed to circumvent props mismatch in types
  ThumbsFeedback,
  Checkpoint,
  Checklist,
  ChecklistStep,
  ChecklistItem,
  EnterpriseFeatureBadge,
  EnterpriseFeatureCallout,
  EnterpriseFeatureWidget,
  InlineCTA,
  Callout,
  FAQSection,
  SkillsTable,
  SkillsBanner,
};

export default MDXComponents;
