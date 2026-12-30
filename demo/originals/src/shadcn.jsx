/** The examples of the playground, made with shadcn/ui. It only has these variants. */
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";

import { Alert, AlertTitle } from "./shadcn/alert.jsx";
import { Badge } from "./shadcn/badge.jsx";
import { Button } from "./shadcn/button.jsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./shadcn/card.jsx";
import { Checkbox } from "./shadcn/checkbox.jsx";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./shadcn/dialog.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "./shadcn/dropdown-menu.jsx";
import { Input } from "./shadcn/input.jsx";
import { Progress } from "./shadcn/progress.jsx";
import { RadioGroup, RadioGroupItem } from "./shadcn/radio-group.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./shadcn/select.jsx";
import { Toaster } from "./shadcn/sonner.jsx";
import { Spinner } from "./shadcn/spinner.jsx";
import { Switch } from "./shadcn/switch.jsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./shadcn/tabs.jsx";
import { Textarea } from "./shadcn/textarea.jsx";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./shadcn/tooltip.jsx";
import { MORE } from "./shadcn-more.jsx";
import { ALERTS, Column, FRUIT, OSLO, Plus, Row, TABS } from "./shared.jsx";

const ICONS = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert };
const Field = ({ label, help, children }) => (
  <label className="grid gap-3 text-sm">
    <span className="leading-none font-medium">{label}</span>
    {children}
    {help && <span className="text-muted-foreground">{help}</span>}
  </label>
);
const Choice = ({ label, children }) => (
  <label className="flex items-center gap-3 text-sm leading-none font-medium">
    {children}
    {label}
  </label>
);

export const EXAMPLES = {
  ...MORE,
  "button-basic": () => (
    <>
      <Button>Save</Button> <Button variant="secondary">Cancel</Button>
    </>
  ),
  "button-variants": () => (
    <div className="variants">
      <Button variant="secondary">neutral</Button>
      <span />
      <Button variant="outline">neutral</Button>
      <Button variant="ghost">neutral</Button>
      <Button>primary</Button>
      <Button variant="secondary">primary</Button>
      <span />
      <span />
      <Button variant="destructive">danger</Button>
    </div>
  ),
  "button-sizes": () => (
    <>
      <Button size="xs">Extra small</Button> <Button size="sm">Small</Button>{" "}
      <Button>Medium</Button> <Button size="lg">Large</Button>
    </>
  ),
  "button-icons": () => (
    <>
      <Button>
        <Plus />
        Add
      </Button>{" "}
      <Button variant="outline">
        Add
        <Plus />
      </Button>{" "}
      <Button variant="ghost" size="icon" aria-label="Add">
        <Plus />
      </Button>
    </>
  ),
  "button-disabled": () => (
    <>
      <Button disabled>solid</Button>{" "}
      <Button variant="secondary" disabled>
        soft
      </Button>{" "}
      <Button variant="outline" disabled>
        outline
      </Button>{" "}
      <Button variant="ghost" disabled>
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
      <Field label="Email" help="We never share it.">
        <Input placeholder="name@example.com" />
      </Field>
    </Column>
  ),
  "text-field-states": () => (
    <Column>
      <Field label="Error" help="This city does not exist.">
        <Input aria-invalid defaultValue="Oslo!" />
      </Field>
      <Field label="Disabled">
        <Input disabled defaultValue="Oslo" />
      </Field>
    </Column>
  ),
  "textarea-basic": () => (
    <Column>
      <Field label="Message">
        <Textarea />
      </Field>
      <Field label="About you" help="In a few lines.">
        <Textarea defaultValue="I live in Oslo." />
      </Field>
    </Column>
  ),
  "select-basic": () => (
    <Column>
      <Field label="Fruit">
        <Select>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="" />
          </SelectTrigger>
          <SelectContent>
            {FRUIT.map(({ label, ...rest }) => (
              <SelectItem key={label} {...rest}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    </Column>
  ),
  "checkbox-basic": () => (
    <Row>
      <Choice label="Off">
        <Checkbox />
      </Choice>
      <Choice label="On">
        <Checkbox defaultChecked />
      </Choice>
    </Row>
  ),
  "radio-group-basic": () => (
    <RadioGroup defaultValue="m">
      <Choice label="Small">
        <RadioGroupItem value="s" />
      </Choice>
      <Choice label="Medium">
        <RadioGroupItem value="m" />
      </Choice>
      <Choice label="Large">
        <RadioGroupItem value="l" disabled />
      </Choice>
    </RadioGroup>
  ),
  "switch-basic": () => (
    <Row>
      <Choice label="Off">
        <Switch />
      </Choice>
      <Choice label="On">
        <Switch defaultChecked />
      </Choice>
    </Row>
  ),
  "dialog-basic": () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this file?</DialogTitle>
          <DialogDescription>You cannot take this back.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="destructive">Delete</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  "menu-basic": () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">Edit</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem>
          Copy <DropdownMenuShortcut>Ctrl+C</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem disabled>Paste</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  "tooltip-basic": () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="secondary">At once</Button>
      </TooltipTrigger>
      <TooltipContent>Opens at once</TooltipContent>
    </Tooltip>
  ),
  "alert-basic": () => (
    <Column width={560}>
      {ALERTS.map(([intent, text]) => {
        const Icon = ICONS[intent];
        return (
          <Alert key={intent} variant={intent === "danger" ? "destructive" : "default"}>
            <Icon />
            <AlertTitle>{text}</AlertTitle>
          </Alert>
        );
      })}
    </Column>
  ),
  "toast-basic": () => {
    useEffect(() => {
      toast("Your changes are saved.", { duration: Infinity });
    }, []);
    return <Toaster />;
  },
  "badge-basic": () => (
    <Row>
      <Badge variant="secondary">neutral</Badge>
      <Badge variant="outline">neutral</Badge>
      <Badge>primary</Badge>
      <Badge variant="destructive">danger</Badge>
    </Row>
  ),
  "progress-bar": () => (
    <Column>
      <Progress value={60} />
    </Column>
  ),
  "progress-circle": () => <Spinner />,
  "tabs-basic": () => (
    <Tabs defaultValue="profile">
      <TabsList>
        {TABS.map(({ value, label, disabled }) => (
          <TabsTrigger key={value} value={value} disabled={disabled}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {TABS.map(({ value, text }) => (
        <TabsContent key={value} value={value}>
          {text}
        </TabsContent>
      ))}
    </Tabs>
  ),
  "card-basic": () => (
    <Card className="max-w-[340px]">
      <CardHeader>
        <CardTitle>Oslo</CardTitle>
        <CardDescription>The capital of Norway</CardDescription>
      </CardHeader>
      <CardContent className="text-sm">{OSLO}</CardContent>
      <CardFooter>
        <Button variant="ghost">Read more</Button>
      </CardFooter>
    </Card>
  ),
};

export const Page = ({ children }) => <TooltipProvider>{children}</TooltipProvider>;
