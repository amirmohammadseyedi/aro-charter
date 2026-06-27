import React, { useState, useMemo } from "react";
import {
  Bus, Calendar, Clock, MapPin, ArrowLeft, ChevronLeft, ChevronRight,
  Check, X, Plus, Minus, Send, Wallet, Users, Ticket, CheckCircle2, XCircle,
  Search, User, FileText, AlertCircle, History,
} from "lucide-react";
import { j2d, monthLen, toGregorian, todayJalali } from "../../utils/jalali.js";
import { toFa, J_MONTHS, WD_SHORT, pad2, fmtDateLong, fmtDateShort, fmtTime, fmtToman, FA } from "../../utils/persian.js";
import { CHARTER_TYPES, BUS_TYPES, PURPOSES, labelOf, busLabel, STATUS } from "../../constants/domain.js";

export default function Stepper({ value, onChange, min = 1, max = 99 }) {
  const set = (v) => onChange(Math.max(min, Math.min(max, v)));
  return (
    <div className="cb-step">
      <button type="button" onClick={() => set(value - 1)}><Minus size={17} /></button>
      <input value={toFa(value)} readOnly />
      <button type="button" onClick={() => set(value + 1)}><Plus size={17} /></button>
    </div>
  );
}

