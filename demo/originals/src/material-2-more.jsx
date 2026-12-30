/** More examples with Material UI. Its date and time pickers are in a separate package. */
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  AppBar,
  Avatar,
  Badge,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Checkbox,
  Chip,
  Divider,
  Drawer,
  FormControlLabel,
  IconButton,
  Link,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Pagination,
  Popover,
  Skeleton,
  Slider,
  SvgIcon,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Typography,
} from "@mui/material";
import { useState } from "react";

import { FACE } from "../../playground/examples/shared.js";
import { CITIES, Column, Icon, OSLO, Row, SECTIONS } from "./shared.jsx";

const Glyph = ({ name }) => (
  <SvgIcon>
    <Icon name={name} />
  </SvgIcon>
);
const Entry = ({ icon, text, more, ...rest }) => (
  <ListItemButton {...rest}>
    {icon && (
      <ListItemIcon>
        <Glyph name={icon} />
      </ListItemIcon>
    )}
    <ListItemText primary={text} secondary={more} />
  </ListItemButton>
);

export const MORE = {
  "button-group-basic": () => (
    <ButtonGroup color="inherit">
      <Button>Day</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  ),
  "button-group-split": () => (
    <ButtonGroup variant="contained">
      <Button>Save</Button>
      <Button size="small">
        <Glyph name="down" />
      </Button>
    </ButtonGroup>
  ),
  "toggle-group-basic": () => (
    <ToggleButtonGroup value="week" exclusive>
      <ToggleButton value="day">Day</ToggleButton>
      <ToggleButton value="week">Week</ToggleButton>
      <ToggleButton value="month">Month</ToggleButton>
      <ToggleButton value="year" disabled>
        Year
      </ToggleButton>
    </ToggleButtonGroup>
  ),
  "slider-basic": () => (
    <Column>
      <Slider defaultValue={40} />
    </Column>
  ),
  "slider-range": () => (
    <Column>
      <Slider defaultValue={[20, 60]} />
    </Column>
  ),
  "app-bar-basic": () => (
    <AppBar position="static">
      <Toolbar>
        <IconButton edge="start" color="inherit" sx={{ mr: 2 }}>
          <Glyph name="menu" />
        </IconButton>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Notes
        </Typography>
        <Button color="inherit">Log in</Button>
      </Toolbar>
    </AppBar>
  ),
  "nav-basic": () => (
    <List sx={{ maxWidth: 280 }}>
      <Entry icon="home" text="Home" selected />
      <ListItemButton>
        <ListItemIcon>
          <Glyph name="mail" />
        </ListItemIcon>
        <ListItemText primary="Mail" />
        <Badge badgeContent={3} color="primary" sx={{ mr: 1 }} />
      </ListItemButton>
      <ListSubheader>Settings</ListSubheader>
      <Entry text="Profile" />
      <Entry text="Security" />
    </List>
  ),
  "tab-bar-basic": () => (
    <Box sx={{ boxShadow: 3, m: -3 }}>
      <BottomNavigation showLabels value={0}>
        <BottomNavigationAction label="Home" icon={<Glyph name="home" />} />
        <BottomNavigationAction label="Search" icon={<Glyph name="search" />} />
        <BottomNavigationAction
          label="Mail"
          icon={
            <Badge badgeContent={3} color="error">
              <Glyph name="mail" />
            </Badge>
          }
        />
        <BottomNavigationAction label="Me" icon={<Glyph name="person" />} />
      </BottomNavigation>
    </Box>
  ),
  "breadcrumb-basic": () => (
    <Breadcrumbs>
      <Link underline="hover" color="inherit" href="#home">
        Home
      </Link>
      <Link underline="hover" color="inherit" href="#books">
        Books
      </Link>
      <Typography sx={{ color: "text.primary" }}>Poetry</Typography>
    </Breadcrumbs>
  ),
  "pagination-basic": () => <Pagination count={10} defaultPage={3} color="primary" />,
  "drawer-basic": () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="contained" onClick={() => setOpen(true)}>
          Open
        </Button>
        <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
          <Box sx={{ width: 320, p: 2 }}>
            <Typography variant="h6">Filters</Typography>
            <FormControlLabel control={<Checkbox defaultChecked />} label="In stock" />
          </Box>
        </Drawer>
      </>
    );
  },
  "popover-basic": () => {
    const [anchor, setAnchor] = useState(null);
    return (
      <>
        <Button
          variant="contained"
          color="inherit"
          onClick={(event) => setAnchor(event.currentTarget)}
        >
          Details
        </Button>
        <Popover
          open={Boolean(anchor)}
          anchorEl={anchor}
          onClose={() => setAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <Typography sx={{ p: 2 }}>{OSLO}</Typography>
        </Popover>
      </>
    );
  },
  "skeleton-basic": () => (
    <div style={{ display: "flex", gap: 16, maxWidth: 320 }}>
      <Skeleton variant="circular" width={40} height={40} />
      <div style={{ flex: 1 }}>
        <Skeleton variant="text" />
        <Skeleton variant="text" width="60%" />
      </div>
    </div>
  ),
  "accordion-basic": () => (
    <div style={{ maxWidth: 480 }}>
      {SECTIONS.map(({ title, text, disabled }, index) => (
        <Accordion key={title} defaultExpanded={index === 0} disabled={disabled}>
          <AccordionSummary expandIcon={<Glyph name="down" />}>{title}</AccordionSummary>
          <AccordionDetails>{text}</AccordionDetails>
        </Accordion>
      ))}
    </div>
  ),
  "avatar-basic": () => (
    <Row>
      <Avatar src={FACE} />
      <Avatar>AL</Avatar>
      <Avatar />
    </Row>
  ),
  "chip-basic": () => (
    <Row>
      <Chip label="Plain" />
      <Chip label="Outline" variant="outlined" />
      <Chip label="Filter" variant="outlined" onClick={() => undefined} />
      <Chip label="Chosen" color="primary" onClick={() => undefined} />
      <Chip label="Remove me" onDelete={() => undefined} />
      <Chip label="Disabled" disabled />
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
    <List sx={{ maxWidth: 360 }}>
      <Entry icon="mail" text="Inbox" selected />
      <Entry icon="home" text="Home" more="Bills and repairs" />
      <Entry icon="trash" text="Trash" disabled />
    </List>
  ),
  "table-basic": () => (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>City</TableCell>
          <TableCell>Country</TableCell>
          <TableCell align="right">People</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {CITIES.map(([city, country, people]) => (
          <TableRow key={city}>
            <TableCell>{city}</TableCell>
            <TableCell>{country}</TableCell>
            <TableCell align="right">{people}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};
