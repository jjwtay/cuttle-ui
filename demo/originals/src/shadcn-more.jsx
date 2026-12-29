/** More examples with shadcn/ui. It has no app bar, chip and time picker. */
import { ChevronDown, User } from "lucide-react";

import { FACE } from "../../playground/examples/shared.js";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./shadcn/accordion.jsx";
import { Avatar, AvatarFallback, AvatarImage } from "./shadcn/avatar.jsx";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./shadcn/breadcrumb.jsx";
import { ButtonGroup, ButtonGroupSeparator } from "./shadcn/button-group.jsx";
import { Button } from "./shadcn/button.jsx";
import { Calendar } from "./shadcn/calendar.jsx";
import { Checkbox } from "./shadcn/checkbox.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./shadcn/dropdown-menu.jsx";
import { Input } from "./shadcn/input.jsx";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "./shadcn/item.jsx";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./shadcn/pagination.jsx";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./shadcn/popover.jsx";
import { Separator } from "./shadcn/separator.jsx";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./shadcn/sheet.jsx";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "./shadcn/sidebar.jsx";
import { Skeleton } from "./shadcn/skeleton.jsx";
import { Slider } from "./shadcn/slider.jsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./shadcn/table.jsx";
import { ToggleGroup, ToggleGroupItem } from "./shadcn/toggle-group.jsx";
import { CITIES, Column, Icon, OSLO, Row, SECTIONS } from "./shared.jsx";

const Page = ({ number, ...rest }) => (
  <PaginationItem>
    <PaginationLink href="#there" {...rest}>
      {number}
    </PaginationLink>
  </PaginationItem>
);
const Entry = ({ icon, text, badge, ...rest }) => (
  <SidebarMenuItem>
    <SidebarMenuButton {...rest}>
      {icon && <Icon name={icon} />}
      <span>{text}</span>
    </SidebarMenuButton>
    {badge && <SidebarMenuBadge>{badge}</SidebarMenuBadge>}
  </SidebarMenuItem>
);

export const MORE = {
  "button-group-basic": () => (
    <ButtonGroup>
      <Button variant="outline">Day</Button>
      <Button variant="outline">Week</Button>
      <Button variant="outline">Month</Button>
    </ButtonGroup>
  ),
  "button-group-split": () => (
    <ButtonGroup>
      <Button>Save</Button>
      <ButtonGroupSeparator />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon">
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Save a copy</DropdownMenuItem>
          <DropdownMenuItem>Save and close</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  ),
  "toggle-group-basic": () => (
    <ToggleGroup type="single" variant="outline" defaultValue="week">
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
      <ToggleGroupItem value="year" disabled>
        Year
      </ToggleGroupItem>
    </ToggleGroup>
  ),
  "slider-basic": () => (
    <Column>
      <Slider defaultValue={[40]} />
    </Column>
  ),
  "slider-range": () => (
    <Column>
      <Slider defaultValue={[20, 60]} />
    </Column>
  ),
  "file-field-basic": () => (
    <Column>
      <label className="grid gap-3 text-sm font-medium">
        Picture
        <Input type="file" />
      </label>
      <label className="grid gap-3 text-sm font-medium">
        Documents
        <Input type="file" multiple />
      </label>
      <label className="grid gap-3 text-sm font-medium">
        Disabled
        <Input type="file" disabled />
      </label>
    </Column>
  ),
  "calendar-basic": () => (
    <Calendar
      mode="single"
      captionLayout="label"
      selected={new Date(2026, 11, 24)}
      defaultMonth={new Date(2026, 11, 24)}
      showOutsideDays={false}
    />
  ),
  "nav-basic": () => (
    <SidebarProvider className="min-h-0" style={{ "--sidebar-width": "280px" }}>
      <Sidebar collapsible="none" className="h-auto">
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <Entry icon="home" text="Home" isActive />
              <Entry icon="mail" text="Mail" badge="3" />
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Settings</SidebarGroupLabel>
            <SidebarMenu>
              <Entry text="Profile" />
              <Entry text="Security" />
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  ),
  "breadcrumb-basic": () => (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#home">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#books">Books</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Poetry</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  "pagination-basic": () => (
    <Pagination className="justify-start">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#there" />
        </PaginationItem>
        <Page number="2" />
        <Page number="3" isActive />
        <Page number="4" />
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#there" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
  "drawer-basic": () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button>Open</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
        </SheetHeader>
        <label className="flex items-center gap-3 px-4 text-sm font-medium">
          <Checkbox defaultChecked />
          In stock
        </label>
        <SheetFooter>
          <Button>Done</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
  "popover-basic": () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">Details</Button>
      </PopoverTrigger>
      <PopoverContent align="start">
        <PopoverHeader>
          <PopoverTitle>Oslo</PopoverTitle>
          <PopoverDescription>{OSLO}</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
  "skeleton-basic": () => (
    <div className="flex max-w-80 gap-4">
      <Skeleton className="size-10 rounded-full" />
      <div className="grid flex-1 gap-2">
        <Skeleton className="h-4" />
        <Skeleton className="h-4 w-3/5" />
      </div>
    </div>
  ),
  "accordion-basic": () => (
    <Accordion type="single" collapsible defaultValue="Delivery" className="max-w-[480px]">
      {SECTIONS.map(({ title, text, disabled }) => (
        <AccordionItem key={title} value={title} disabled={disabled}>
          <AccordionTrigger>{title}</AccordionTrigger>
          <AccordionContent>{text}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  ),
  "avatar-basic": () => (
    <Row>
      <Avatar>
        <AvatarImage src={FACE} />
      </Avatar>
      <Avatar>
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>
          <User className="size-4" />
        </AvatarFallback>
      </Avatar>
    </Row>
  ),
  "divider-basic": () => (
    <Column>
      <span>Above</span>
      <Separator />
      <span>Below</span>
    </Column>
  ),
  "list-basic": () => (
    <div className="grid max-w-[360px]">
      <Item>
        <ItemMedia>
          <Icon name="mail" className="size-4" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Inbox</ItemTitle>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia>
          <Icon name="home" className="size-4" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Home</ItemTitle>
          <ItemDescription>Bills and repairs</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
  "table-basic": () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>City</TableHead>
          <TableHead>Country</TableHead>
          <TableHead className="text-right">People</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {CITIES.map(([city, country, people]) => (
          <TableRow key={city}>
            <TableCell>{city}</TableCell>
            <TableCell>{country}</TableCell>
            <TableCell className="text-right">{people}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};
