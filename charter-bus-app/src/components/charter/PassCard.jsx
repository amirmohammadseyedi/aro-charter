import React, { useState, useMemo } from "react";
import {
  Bus, Calendar, Clock, MapPin, ArrowLeft, ChevronLeft, ChevronRight,
  Check, X, Plus, Minus, Send, Wallet, Users, Ticket, CheckCircle2, XCircle,
  Search, User, FileText, AlertCircle, History,
} from "lucide-react";
import { j2d, monthLen, toGregorian, todayJalali } from "../../utils/jalali.js";
import { toFa, J_MONTHS, WD_SHORT, pad2, fmtDateLong, fmtDateShort, fmtTime, fmtToman, FA } from "../../utils/persian.js";
import { CHARTER_TYPES, BUS_TYPES, PURPOSES, labelOf, busLabel, STATUS } from "../../constants/domain.js";

import Badge from "./Badge.jsx";
import RoutePass from "./RoutePass.jsx";
export default function PassCard({ r, onClick }) {
  return (
    <div className="cb-pass" onClick={onClick}>
      <div className="cb-pass-top">
        <span className="cb-code">{r.code}</span>
        <Badge status={r.status} />
      </div>
      <RoutePass r={r} />
      <div className="cb-perf" />
      <div className="cb-meta">
        <span><Calendar size={14} />{fmtDateShort(r.jDate)}</span>
        <span><Clock size={14} />{fmtTime(r.departureTime)}</span>
        {r.returnDate && (
          <span><Calendar size={14} />برگشت {fmtDateShort(r.returnDate)}{r.returnTime ? ` ${fmtTime(r.returnTime)}` : ""}</span>
        )}
        <span><Bus size={14} />{busLabel(r.busType)}</span>
        <span><Users size={14} />{toFa(r.passengerCount ?? 1)} مسافر</span>
        {(r.serviceCount ?? 1) > 1 && (
          <span><Bus size={14} />{toFa(r.serviceCount)} سرویس</span>
        )}
        {r.proposedPrice != null && (
          <span><Wallet size={14} />{fmtToman(r.proposedPrice)}</span>
        )}
        {r.previousProposedPrice != null && (
          <span style={{ textDecoration: "line-through", opacity: 0.6 }}><Wallet size={14} />{fmtToman(r.previousProposedPrice)}</span>
        )}
      </div>
    </div>
  );
}

