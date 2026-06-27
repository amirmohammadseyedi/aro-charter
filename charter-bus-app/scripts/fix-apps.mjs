import fs from "fs";

const lines = fs.readFileSync("src/App.jsx", "utf8").split("\n");

const passHeader = `import { useState } from "react";
import {
  Bus, ChevronRight, User, LogOut, Plus, ClipboardList, History, Home, Inbox, Wallet,
} from "lucide-react";
import { toFa } from "../../utils/persian.js";
import PassCard from "../../components/charter/PassCard.jsx";
import Empty from "../../components/charter/Empty.jsx";
import NewRequestForm from "../../components/charter/NewRequestForm.jsx";
import RequestDetail from "../../components/charter/RequestDetail.jsx";

`;

const supHeader = `import { useState } from "react";
import {
  LayoutGrid, ChevronRight, ClipboardList, LogOut, Inbox, TrendingUp, History,
  Wallet, Send,
} from "lucide-react";
import { toFa, fmtToman, FA } from "../../utils/persian.js";
import PassCard from "../../components/charter/PassCard.jsx";
import Empty from "../../components/charter/Empty.jsx";
import RequestDetail from "../../components/charter/RequestDetail.jsx";
import Sheet from "../../components/charter/Sheet.jsx";

const SUP_FILTERS = [
  { id: "all", label: "همه", match: () => true },
  { id: "pending", label: "جدید", match: (r) => r.status === "pending" },
  { id: "reviewing", label: "در حال بررسی", match: (r) => r.status === "reviewing" },
  { id: "quoted", label: "منتظر مسافر", match: (r) => r.status === "quoted" },
  { id: "accepted", label: "تأیید مسافر", match: (r) => r.status === "accepted" },
  { id: "confirmed", label: "قطعی", match: (r) => r.status === "confirmed" },
  { id: "closed", label: "رد‌شده", match: (r) => ["rejected", "declined"].includes(r.status) },
];

`;

const passBody = lines.slice(1076, 1165).join("\n").replace(/^function PassengerApp/, "export default function PassengerApp");
const supBody = lines.slice(1179, 1339).join("\n").replace(/^function SupplierApp/, "export default function SupplierApp");

fs.writeFileSync("src/features/passenger/PassengerApp.jsx", passHeader + passBody);
fs.writeFileSync("src/features/supplier/SupplierApp.jsx", supHeader + supBody);
console.log("done");
