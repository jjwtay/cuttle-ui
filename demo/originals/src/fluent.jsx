/** The examples of the playground, made with the React components of Fluent. */
import {
  Badge,
  Body1,
  Button,
  Caption1,
  Card,
  CardFooter,
  CardHeader,
  Checkbox,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  DialogTrigger,
  Dropdown,
  Field,
  FluentProvider,
  Input,
  Menu,
  MenuDivider,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  MessageBar,
  MessageBarBody,
  Option,
  ProgressBar,
  Radio,
  RadioGroup,
  Spinner,
  Switch,
  Tab,
  TabList,
  Textarea,
  Toast,
  Toaster,
  ToastTitle,
  Tooltip,
  useToastController,
  webDarkTheme,
  webLightTheme,
} from "@fluentui/react-components";
import { useEffect, useState } from "react";

import { MORE } from "./fluent-more.jsx";
import { ALERTS, Column, FRUIT, OSLO, Plus, Row, TABS } from "./shared.jsx";

const BADGES = [
  ["neutral", "informative"],
  ["primary", "brand"],
  ["success", "success"],
  ["warning", "warning"],
  ["danger", "danger"],
];

export const EXAMPLES = {
  ...MORE,
  "button-basic": () => (
    <>
      <Button appearance="primary">Save</Button> <Button>Cancel</Button>
    </>
  ),
  "button-variants": () => (
    <div className="variants">
      <Button>neutral</Button>
      <span />
      <Button appearance="outline">neutral</Button>
      <Button appearance="subtle">neutral</Button>
      <Button appearance="primary">primary</Button>
    </div>
  ),
  "button-sizes": () => (
    <>
      <Button appearance="primary" size="small">
        Small
      </Button>{" "}
      <Button appearance="primary">Medium</Button>{" "}
      <Button appearance="primary" size="large">
        Large
      </Button>
    </>
  ),
  "button-icons": () => (
    <Row>
      <Button appearance="primary" icon={<Plus width="20" />}>
        Add
      </Button>
      <Button appearance="outline" icon={<Plus width="20" />} iconPosition="after">
        Add
      </Button>
      <Button appearance="subtle" icon={<Plus width="20" />} aria-label="Add" />
    </Row>
  ),
  "button-disabled": () => (
    <>
      <Button appearance="primary" disabled>
        solid
      </Button>{" "}
      <Button appearance="outline" disabled>
        outline
      </Button>{" "}
      <Button appearance="subtle" disabled>
        text
      </Button>
    </>
  ),
  "text-field-basic": () => (
    <Column>
      <Field label="Name">
        <Input />
      </Field>
      <Field label="City">
        <Input defaultValue="Oslo" />
      </Field>
      <Field label="Email" hint="We never share it.">
        <Input placeholder="name@example.com" />
      </Field>
    </Column>
  ),
  "text-field-states": () => (
    <Column>
      <Field label="Required" required>
        <Input />
      </Field>
      <Field label="Error" validationMessage="This city does not exist.">
        <Input defaultValue="Oslo!" />
      </Field>
      <Field label="Disabled">
        <Input defaultValue="Oslo" disabled />
      </Field>
      <Field label="Read only">
        <Input defaultValue="Oslo" readOnly />
      </Field>
    </Column>
  ),
  "textarea-basic": () => (
    <Column>
      <Field label="Message">
        <Textarea />
      </Field>
      <Field label="About you" hint="In a few lines.">
        <Textarea defaultValue="I live in Oslo." />
      </Field>
    </Column>
  ),
  "select-basic": () => (
    <Column>
      <Field label="Fruit">
        <Dropdown>
          {FRUIT.map(({ value, label, disabled }) => (
            <Option key={value} value={value} disabled={disabled}>
              {label}
            </Option>
          ))}
        </Dropdown>
      </Field>
    </Column>
  ),
  "checkbox-basic": () => (
    <Row>
      <Checkbox label="Off" />
      <Checkbox label="On" defaultChecked />
      <Checkbox label="Some" defaultChecked="mixed" />
    </Row>
  ),
  "radio-group-basic": () => (
    <Field label="Size">
      <RadioGroup defaultValue="m">
        <Radio value="s" label="Small" />
        <Radio value="m" label="Medium" />
        <Radio value="l" label="Large" disabled />
      </RadioGroup>
    </Field>
  ),
  "switch-basic": () => (
    <Row>
      <Switch label="Off" />
      <Switch label="On" defaultChecked />
    </Row>
  ),
  "dialog-basic": () => (
    <Dialog>
      <DialogTrigger disableButtonEnhancement>
        <Button appearance="primary">Open</Button>
      </DialogTrigger>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>Delete this file?</DialogTitle>
          <DialogContent>You cannot take this back.</DialogContent>
          <DialogActions>
            <DialogTrigger disableButtonEnhancement>
              <Button appearance="subtle">Cancel</Button>
            </DialogTrigger>
            <DialogTrigger disableButtonEnhancement>
              <Button appearance="primary">Delete</Button>
            </DialogTrigger>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  ),
  "menu-basic": () => (
    <Menu>
      <MenuTrigger disableButtonEnhancement>
        <Button>Edit</Button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItem secondaryContent="Ctrl+C">Copy</MenuItem>
          <MenuItem disabled>Paste</MenuItem>
          <MenuDivider />
          <MenuItem>Delete</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  ),
  "tooltip-basic": () => (
    <Tooltip content="Opens at once" relationship="description" showDelay={0} positioning="below">
      <Button>At once</Button>
    </Tooltip>
  ),
  "alert-basic": () => (
    <Column width={560}>
      {ALERTS.map(([intent, text]) => (
        <MessageBar key={intent} intent={intent === "danger" ? "error" : intent}>
          <MessageBarBody>{text}</MessageBarBody>
        </MessageBar>
      ))}
    </Column>
  ),
  "toast-basic": () => {
    const { dispatchToast } = useToastController("toaster");
    useEffect(() => {
      dispatchToast(
        <Toast>
          <ToastTitle media={null}>Your changes are saved.</ToastTitle>
        </Toast>,
        { timeout: -1 },
      );
    }, [dispatchToast]);
    return <Toaster toasterId="toaster" />;
  },
  "badge-basic": () => (
    <div className="variants">
      {BADGES.map(([label, color]) => [
        ...["filled", "tint", "outline"].map((appearance) => (
          <Badge key={label + appearance} appearance={appearance} color={color}>
            {label}
          </Badge>
        )),
        <span key={label} />,
      ])}
    </div>
  ),
  "progress-bar": () => (
    <Column>
      <ProgressBar value={0.6} />
      <ProgressBar />
    </Column>
  ),
  "progress-circle": () => <Spinner />,
  "tabs-basic": () => {
    const [value, setValue] = useState("profile");
    return (
      <>
        <TabList selectedValue={value} onTabSelect={(_, tab) => setValue(tab.value)}>
          {TABS.map((tab) => (
            <Tab key={tab.value} value={tab.value} disabled={tab.disabled}>
              {tab.label}
            </Tab>
          ))}
        </TabList>
        <div style={{ padding: 12 }}>{TABS.find((tab) => tab.value === value).text}</div>
      </>
    );
  },
  "card-basic": () => (
    <Card style={{ maxWidth: 340 }}>
      <CardHeader
        header={
          <Body1>
            <b>Oslo</b>
          </Body1>
        }
        description={<Caption1>The capital of Norway</Caption1>}
      />
      {OSLO}
      <CardFooter>
        <Button appearance="transparent">Read more</Button>
      </CardFooter>
    </Card>
  ),
};

export const Page = ({ color, children }) => {
  const theme = color === "dark" ? webDarkTheme : webLightTheme;
  document.documentElement.style.background = theme.colorNeutralBackground1;
  return (
    <FluentProvider theme={theme} style={{ margin: -24, padding: 24 }}>
      {children}
    </FluentProvider>
  );
};
