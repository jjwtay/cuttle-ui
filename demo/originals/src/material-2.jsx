/** The examples of the playground, made with Material UI. */
import {
  Alert,
  Button,
  Card,
  CardActions,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  IconButton,
  LinearProgress,
  Menu,
  MenuItem,
  Radio,
  RadioGroup,
  Snackbar,
  SvgIcon,
  Switch,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { useState } from "react";

import { MORE } from "./material-2-more.jsx";
import { ALERTS, Column, FRUIT, OSLO, Row, TABS } from "./shared.jsx";

const Plus = () => (
  <SvgIcon fontSize="inherit">
    <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2" />
  </SvgIcon>
);
const COLORS = [
  ["neutral", "inherit"],
  ["primary", "primary"],
  ["secondary", "secondary"],
  ["success", "success"],
  ["warning", "warning"],
  ["danger", "error"],
  ["info", "info"],
];

export const EXAMPLES = {
  ...MORE,
  "button-basic": () => (
    <>
      <Button variant="contained">Save</Button>{" "}
      <Button variant="contained" color="inherit">
        Cancel
      </Button>
    </>
  ),
  "button-variants": () => (
    <div className="variants">
      {COLORS.map(([label, color]) => [
        <Button key={`${label}1`} variant="contained" color={color}>
          {label}
        </Button>,
        <span key={`${label}2`} />,
        <Button key={`${label}3`} variant="outlined" color={color}>
          {label}
        </Button>,
        <Button key={`${label}4`} color={color}>
          {label}
        </Button>,
      ])}
    </div>
  ),
  "button-sizes": () => (
    <>
      <Button variant="contained" size="small">
        Small
      </Button>{" "}
      <Button variant="contained">Medium</Button>{" "}
      <Button variant="contained" size="large">
        Large
      </Button>
    </>
  ),
  "button-icons": () => (
    <>
      <Button variant="contained" startIcon={<Plus />}>
        Add
      </Button>{" "}
      <Button variant="outlined" color="inherit" endIcon={<Plus />}>
        Add
      </Button>{" "}
      <IconButton aria-label="Add" color="inherit">
        <Plus />
      </IconButton>
    </>
  ),
  "button-disabled": () => (
    <>
      <Button variant="contained" disabled>
        solid
      </Button>{" "}
      <Button variant="outlined" disabled>
        outline
      </Button>{" "}
      <Button disabled>text</Button>
    </>
  ),

  "text-field-basic": () => (
    <Column>
      <TextField label="Name" />
      <TextField label="City" defaultValue="Oslo" />
      <TextField label="Email" placeholder="name@example.com" helperText="We never share it." />
    </Column>
  ),
  "text-field-states": () => (
    <Column>
      <TextField label="Required" required />
      <TextField label="Error" defaultValue="Oslo!" error helperText="This city does not exist." />
      <TextField label="Disabled" defaultValue="Oslo" disabled />
      <TextField label="Read only" defaultValue="Oslo" slotProps={{ input: { readOnly: true } }} />
    </Column>
  ),
  "textarea-basic": () => (
    <Column>
      <TextField label="Message" multiline rows={3} />
      <TextField
        label="About you"
        multiline
        rows={3}
        defaultValue="I live in Oslo."
        helperText="In a few lines."
      />
    </Column>
  ),
  "select-basic": () => (
    <Column>
      <TextField label="Fruit" select defaultValue="">
        {FRUIT.map(({ label, ...rest }) => (
          <MenuItem key={label} {...rest}>
            {label}
          </MenuItem>
        ))}
      </TextField>
    </Column>
  ),
  "checkbox-basic": () => (
    <Row>
      <FormControlLabel control={<Checkbox />} label="Off" />
      <FormControlLabel control={<Checkbox defaultChecked />} label="On" />
      <FormControlLabel control={<Checkbox indeterminate />} label="Some" />
    </Row>
  ),
  "radio-group-basic": () => (
    <FormControl>
      <FormLabel>Size</FormLabel>
      <RadioGroup defaultValue="m">
        <FormControlLabel value="s" control={<Radio />} label="Small" />
        <FormControlLabel value="m" control={<Radio />} label="Medium" />
        <FormControlLabel value="l" control={<Radio />} label="Large" disabled />
      </RadioGroup>
    </FormControl>
  ),
  "switch-basic": () => (
    <Row>
      <FormControlLabel control={<Switch />} label="Off" />
      <FormControlLabel control={<Switch defaultChecked />} label="On" />
    </Row>
  ),
  "dialog-basic": () => {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    return (
      <>
        <Button variant="contained" onClick={() => setOpen(true)}>
          Open
        </Button>
        <Dialog open={open} onClose={close}>
          <DialogTitle>Delete this file?</DialogTitle>
          <DialogContent>
            <DialogContentText>You cannot take this back.</DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button color="inherit" onClick={close}>
              Cancel
            </Button>
            <Button variant="contained" color="error" onClick={close}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  },
  "menu-basic": () => {
    const [anchor, setAnchor] = useState(null);
    const close = () => setAnchor(null);
    return (
      <>
        <Button
          variant="contained"
          color="inherit"
          onClick={(event) => setAnchor(event.currentTarget)}
        >
          Edit
        </Button>
        <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close}>
          <MenuItem onClick={close}>Copy</MenuItem>
          <MenuItem disabled>Paste</MenuItem>
          <Divider />
          <MenuItem onClick={close}>Delete</MenuItem>
        </Menu>
      </>
    );
  },
  "tooltip-basic": () => (
    <Row>
      <Tooltip title="Copies the text">
        <IconButton color="inherit">
          <Plus />
        </IconButton>
      </Tooltip>
      <Tooltip title="Opens at once">
        <Button variant="contained" color="inherit">
          At once
        </Button>
      </Tooltip>
    </Row>
  ),
  "alert-basic": () => (
    <Column width={560}>
      {ALERTS.map(([intent, text]) => (
        <Alert key={intent} severity={intent === "danger" ? "error" : intent}>
          {text}
        </Alert>
      ))}
    </Column>
  ),
  "toast-basic": () => (
    <Snackbar
      open
      message="Your changes are saved."
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
    />
  ),
  "badge-basic": () => (
    <div className="variants" style={{ gridTemplateColumns: "repeat(2, max-content)" }}>
      {COLORS.map(([label, color]) =>
        ["filled", "outlined"].map((variant) => (
          <Chip
            key={label + variant}
            size="small"
            label={label}
            variant={variant}
            color={color === "inherit" ? "default" : color}
          />
        )),
      )}
    </div>
  ),
  "progress-bar": () => (
    <Column>
      <LinearProgress variant="determinate" value={60} />
      <LinearProgress />
    </Column>
  ),
  "progress-circle": () => (
    <Row>
      <CircularProgress />
      <CircularProgress variant="determinate" value={70} />
    </Row>
  ),
  "tabs-basic": () => {
    const [value, setValue] = useState("profile");
    return (
      <>
        <Tabs value={value} onChange={(_, next) => setValue(next)}>
          {TABS.map(({ text, ...rest }) => (
            <Tab key={text} {...rest} />
          ))}
        </Tabs>
        <p>{TABS.find((tab) => tab.value === value).text}</p>
      </>
    );
  },
  "card-basic": () => (
    <Card sx={{ maxWidth: 340 }}>
      <CardContent>
        <Typography variant="h5">Oslo</Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
          The capital of Norway
        </Typography>
        <Typography variant="body2">{OSLO}</Typography>
      </CardContent>
      <CardActions>
        <Button>Read more</Button>
      </CardActions>
    </Card>
  ),
};

export const Page = ({ color, children }) => (
  <ThemeProvider theme={createTheme({ palette: { mode: color } })}>
    <CssBaseline />
    {children}
  </ThemeProvider>
);
