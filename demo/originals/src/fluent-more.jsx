/** More examples with Fluent. It has no pagination, app bar, file field and range slider. */
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Avatar,
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbDivider,
  BreadcrumbItem,
  Button,
  Checkbox,
  CounterBadge,
  Divider,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerHeaderTitle,
  InteractionTag,
  InteractionTagPrimary,
  List,
  ListItem,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Nav,
  NavItem,
  NavSectionHeader,
  OverlayDrawer,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  Skeleton,
  SkeletonItem,
  Slider,
  SplitButton,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Tag,
  ToggleButton,
} from "@fluentui/react-components";
import { useState } from "react";

import { FACE } from "../../playground/examples/shared.js";
import { CITIES, Column, Icon, OSLO, Row, SECTIONS } from "./shared.jsx";

export const MORE = {
  "button-group-split": () => (
    <Menu positioning="below-end">
      <MenuTrigger disableButtonEnhancement>
        {(props) => (
          <SplitButton appearance="primary" menuButton={props}>
            Save
          </SplitButton>
        )}
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItem>Save a copy</MenuItem>
          <MenuItem>Save and close</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  ),
  "toggle-group-basic": () => (
    <Row>
      <ToggleButton>Day</ToggleButton>
      <ToggleButton checked>Week</ToggleButton>
      <ToggleButton>Month</ToggleButton>
      <ToggleButton disabled>Year</ToggleButton>
    </Row>
  ),
  "slider-basic": () => (
    <Column>
      <Slider defaultValue={40} />
    </Column>
  ),
  "nav-basic": () => (
    <Nav defaultSelectedValue="home" style={{ maxWidth: 280 }}>
      <NavItem icon={<Icon name="home" width="20" />} value="home">
        Home
      </NavItem>
      <NavItem icon={<Icon name="mail" width="20" />} value="mail">
        Mail <CounterBadge count={3} />
      </NavItem>
      <NavSectionHeader>Settings</NavSectionHeader>
      <NavItem value="profile">Profile</NavItem>
      <NavItem value="security">Security</NavItem>
    </Nav>
  ),
  "breadcrumb-basic": () => (
    <Breadcrumb>
      <BreadcrumbItem>
        <BreadcrumbButton>Home</BreadcrumbButton>
      </BreadcrumbItem>
      <BreadcrumbDivider />
      <BreadcrumbItem>
        <BreadcrumbButton>Books</BreadcrumbButton>
      </BreadcrumbItem>
      <BreadcrumbDivider />
      <BreadcrumbItem>
        <BreadcrumbButton current>Poetry</BreadcrumbButton>
      </BreadcrumbItem>
    </Breadcrumb>
  ),
  "drawer-basic": () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button appearance="primary" onClick={() => setOpen(true)}>
          Open
        </Button>
        <OverlayDrawer position="end" open={open} onOpenChange={(_, next) => setOpen(next.open)}>
          <DrawerHeader>
            <DrawerHeaderTitle>Filters</DrawerHeaderTitle>
          </DrawerHeader>
          <DrawerBody>
            <Checkbox defaultChecked label="In stock" />
          </DrawerBody>
          <DrawerFooter>
            <Button appearance="primary" onClick={() => setOpen(false)}>
              Done
            </Button>
          </DrawerFooter>
        </OverlayDrawer>
      </>
    );
  },
  "popover-basic": () => (
    <Popover positioning="below-start">
      <PopoverTrigger disableButtonEnhancement>
        <Button>Details</Button>
      </PopoverTrigger>
      <PopoverSurface style={{ maxWidth: 330 }}>{OSLO}</PopoverSurface>
    </Popover>
  ),
  "skeleton-basic": () => (
    <Skeleton style={{ display: "flex", gap: 16, maxWidth: 320 }}>
      <SkeletonItem shape="circle" size={40} />
      <div style={{ display: "grid", flex: 1, gap: 4 }}>
        <SkeletonItem size={16} />
        <SkeletonItem size={16} style={{ width: "60%" }} />
      </div>
    </Skeleton>
  ),
  "accordion-basic": () => (
    <Accordion defaultOpenItems="Delivery" collapsible style={{ maxWidth: 480 }}>
      {SECTIONS.map(({ title, text, disabled }) => (
        <AccordionItem key={title} value={title} disabled={disabled}>
          <AccordionHeader>{title}</AccordionHeader>
          <AccordionPanel>{text}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  ),
  "avatar-basic": () => (
    <Row>
      <Avatar name="Ada Lovelace" image={{ src: FACE }} />
      <Avatar name="Ada Lovelace" />
      <Avatar />
    </Row>
  ),
  "chip-basic": () => (
    <Row>
      <Tag>Plain</Tag>
      <Tag appearance="outline">Outline</Tag>
      <InteractionTag appearance="outline">
        <InteractionTagPrimary>Filter</InteractionTagPrimary>
      </InteractionTag>
      <InteractionTag selected>
        <InteractionTagPrimary>Chosen</InteractionTagPrimary>
      </InteractionTag>
      <Tag dismissible>Remove me</Tag>
      <Tag disabled>Disabled</Tag>
    </Row>
  ),
  "divider-basic": () => (
    <Column>
      <span>Above</span>
      <Divider />
      <span>Below</span>
      <Divider>or</Divider>
    </Column>
  ),
  "list-basic": () => (
    <List navigationMode="items" style={{ maxWidth: 360 }}>
      {["Inbox", "Home", "Trash"].map((text) => (
        <ListItem key={text}>{text}</ListItem>
      ))}
    </List>
  ),
  "table-basic": () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHeaderCell>City</TableHeaderCell>
          <TableHeaderCell>Country</TableHeaderCell>
          <TableHeaderCell>People</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {CITIES.map((cells) => (
          <TableRow key={cells[0]}>
            {cells.map((cell) => (
              <TableCell key={cell}>{cell}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};
