import fs from "fs";

const src = fs.readFileSync("src/App.jsx", "utf8");
const lines = src.split("\n");

function slice(startMarker, endMarker) {
  const start = lines.findIndex((l) => l.includes(startMarker));
  const end = lines.findIndex((l, i) => i > start && l.includes(endMarker));
  return lines.slice(start, end).join("\n");
}

const components = slice("6) Small shared", "9) Passenger console");
const passenger = slice("9) Passenger console", "10) Supplier console")
  .replace(/^function PassengerApp/, "export default function PassengerApp");
const supplier = slice("10) Supplier console", "11) Standalone logins")
  .replace(/^function SupplierApp/, "export default function SupplierApp")
  .replace(/^const SUP_FILTERS/, "export const SUP_FILTERS");

const compHeader = `import React, { useState, useMemo } from "react";
import {
  Bus, Calendar, Clock, MapPin, ArrowLeft, ChevronLeft, ChevronRight,
  Check, X, Plus, Minus, Send, Wallet, Users, Ticket, CheckCircle2, XCircle,
  Search, User, FileText, AlertCircle, History,
} from "lucide-react";
import { j2d, monthLen, toGregorian, todayJalali } from "../utils/jalali.js";
import { toFa, J_MONTHS, WD_SHORT, pad2, fmtDateLong, fmtDateShort, fmtTime, fmtToman, FA } from "../utils/persian.js";
import { CHARTER_TYPES, BUS_TYPES, PURPOSES, labelOf, busLabel, STATUS } from "../constants/domain.js";

`;

const passHeader = `import React, { useState } from "react";
import {
  Bus, ChevronRight, User, LogOut, Plus, ClipboardList, History, Home, Inbox, Wallet,
} from "lucide-react";
import { toFa } from "../../utils/persian.js";
import PassCard from "../../components/charter/PassCard.jsx";
import Empty from "../../components/charter/Empty.jsx";
import NewRequestForm from "../../components/charter/NewRequestForm.jsx";
import RequestDetail from "../../components/charter/RequestDetail.jsx";

`;

const supHeader = `import React, { useState } from "react";
import {
  LayoutGrid, ChevronRight, ClipboardList, LogOut, Inbox, TrendingUp, History,
  Wallet, Send,
} from "lucide-react";
import { toFa, fmtToman, FA } from "../../utils/persian.js";
import PassCard from "../../components/charter/PassCard.jsx";
import Empty from "../../components/charter/Empty.jsx";
import RequestDetail from "../../components/charter/RequestDetail.jsx";
import Sheet from "../../components/charter/Sheet.jsx";

`;

// Split components into smaller files - extract key exports
const compLines = components.split("\n");

function extract(name, startPattern, endPattern) {
  const start = compLines.findIndex((l) => l.includes(startPattern));
  let end = compLines.length;
  if (endPattern) {
    end = compLines.findIndex((l, i) => i > start && l.match(endPattern));
  }
  return compLines.slice(start, end).join("\n");
}

const badge = extract("Badge", "const Badge", /^const RoutePass/);
const routePass = extract("RoutePass", "const RoutePass", /^function PassCard/);
const passCard = extract("PassCard", "function PassCard", /^const Empty/);
const empty = extract("Empty", "const Empty", /^function Stepper/);
const stepper = extract("Stepper", "function Stepper", /^function Sheet/);
const sheet = extract("Sheet", "function Sheet", /^function JalaliCalendar/);
const jalaliCal = extract("JalaliCal", "function JalaliCalendar", /^const HOURS/);
const timeAndForm = compLines.slice(compLines.findIndex((l) => l.includes("const HOURS"))).join("\n");

const compImports = `import React, { useState, useMemo } from "react";
import {
  Bus, Calendar, Clock, MapPin, ArrowLeft, ChevronLeft, ChevronRight,
  Check, X, Plus, Minus, Send, Wallet, Users, Ticket, CheckCircle2, XCircle,
  Search, User, FileText, AlertCircle, History,
} from "lucide-react";
import { j2d, monthLen, toGregorian, todayJalali } from "../../utils/jalali.js";
import { toFa, J_MONTHS, WD_SHORT, pad2, fmtDateLong, fmtDateShort, fmtTime, fmtToman, FA } from "../../utils/persian.js";
import { CHARTER_TYPES, BUS_TYPES, PURPOSES, labelOf, busLabel, STATUS } from "../../constants/domain.js";
`;

fs.mkdirSync("src/components/charter", { recursive: true });

fs.writeFileSync("src/components/charter/Badge.jsx", `${compImports}\n${badge.replace("const Badge", "export default function Badge")}\n`);
fs.writeFileSync("src/components/charter/RoutePass.jsx", `${compImports}\n${routePass.replace("const RoutePass", "export default function RoutePass")}\n`);
fs.writeFileSync("src/components/charter/PassCard.jsx", `${compImports}\nimport Badge from "./Badge.jsx";\nimport RoutePass from "./RoutePass.jsx";\n${passCard.replace("function PassCard", "export default function PassCard")}\n`);
fs.writeFileSync("src/components/charter/Empty.jsx", `${compImports}\n${empty.replace("const Empty", "export default function Empty")}\n`);
fs.writeFileSync("src/components/charter/Stepper.jsx", `${compImports}\n${stepper.replace("function Stepper", "export default function Stepper")}\n`);
fs.writeFileSync("src/components/charter/Sheet.jsx", `${compImports}\n${sheet.replace("function Sheet", "export default function Sheet")}\n`);
fs.writeFileSync("src/components/charter/JalaliCalendar.jsx", `${compImports}\nimport Sheet from "./Sheet.jsx";\n${jalaliCal.replace("function JalaliCalendar", "export default function JalaliCalendar")}\n`);

const formHeader = `${compImports}
import Stepper from "./Stepper.jsx";
import JalaliCalendar from "./JalaliCalendar.jsx";
`;
fs.writeFileSync("src/components/charter/NewRequestForm.jsx", `${formHeader}\n${timeAndForm.split("function RequestDetail")[0].replace("function NewRequestForm", "export default function NewRequestForm")}\n`);

const detailPart = timeAndForm.split("function RequestDetail")[1];
const detailRows = detailPart.split("function Timeline")[0];
const timeline = detailPart.split("function Timeline")[1];

fs.writeFileSync("src/components/charter/DetailRows.jsx", `${compImports}\n${detailRows.replace("function DetailRows", "export default function DetailRows")}\n`);
fs.writeFileSync("src/components/charter/Timeline.jsx", `${compImports}\n${timeline.replace("function Timeline", "export default function Timeline").replace(/\n\/\*[\s\S]*$/, "")}\n`);

fs.writeFileSync("src/components/charter/RequestDetail.jsx", `${compImports}
import Badge from "./Badge.jsx";
import RoutePass from "./RoutePass.jsx";
import DetailRows from "./DetailRows.jsx";
import Timeline from "./Timeline.jsx";
${detailPart.match(/function RequestDetail[\s\S]*/)[0].replace("function RequestDetail", "export default function RequestDetail")}
`);

fs.writeFileSync("src/features/passenger/PassengerApp.jsx", passHeader + passenger + "\n");
fs.writeFileSync("src/features/supplier/SupplierApp.jsx", supHeader + supplier + "\n");

console.log("files written");
