import React, { useState, useMemo } from "react";
import {
  Bus, Calendar, Clock, MapPin, ArrowLeft, ChevronLeft, ChevronRight,
  Check, X, Plus, Minus, Send, Wallet, Users, Ticket, CheckCircle2, XCircle,
  Search, User, FileText, AlertCircle, History,
} from "lucide-react";
import { j2d, monthLen, toGregorian, todayJalali } from "../../utils/jalali.js";
import { toFa, J_MONTHS, WD_SHORT, pad2, fmtDateLong, fmtDateShort, fmtTime, fmtToman, FA } from "../../utils/persian.js";
import { CHARTER_TYPES, BUS_TYPES, PURPOSES, labelOf, busLabel, STATUS } from "../../constants/domain.js";

export default function Sheet({ title, onClose, children }) {
  return (
    <div className="cb-overlay" onClick={onClose}>
      <div className="cb-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="cb-grab" />
        <div className="cb-sheet-h">
          <h3>{title}</h3>
          <button className="cb-iconbtn" style={{ background: "#eef1fa", color: "#16264a" }} onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---- Jalali calendar ---- */
