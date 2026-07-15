"use strict";

/* ---------- IPv4 ---------- */

function parseIPv4(str) {
  const parts = String(str).trim().split(".");
  if (parts.length !== 4) return null;
  const octets = [];
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    octets.push(n);
  }
  return octets;
}

function ipv4ToInt(octets) {
  return ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
}

function intToIPv4(int) {
  return [
    (int >>> 24) & 255,
    (int >>> 16) & 255,
    (int >>> 8) & 255,
    int & 255,
  ].join(".");
}

function parsePrefix(str, max) {
  if (!/^\d{1,3}$/.test(String(str).trim())) return null;
  const n = Number(str);
  if (n < 0 || n > max) return null;
  return n;
}

function cidrToIPv4Mask(prefix) {
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  return mask;
}

function calculateIPv4(ipStr, prefixStr) {
  const octets = parseIPv4(ipStr);
  if (!octets) return { error: `Invalid IPv4 address: "${ipStr}"` };

  const prefix = parsePrefix(prefixStr, 32);
  if (prefix === null) return { error: `Invalid prefix length: "${prefixStr}" (must be 0-32)` };

  const ipInt = ipv4ToInt(octets);
  const maskInt = cidrToIPv4Mask(prefix);
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | (~maskInt >>> 0)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;

  const totalHosts = Math.pow(2, 32 - prefix);
  let usableHosts, firstHost, lastHost;

  if (prefix >= 31) {
    usableHosts = prefix === 32 ? 1 : 2;
    firstHost = intToIPv4(networkInt);
    lastHost = intToIPv4(broadcastInt);
  } else {
    usableHosts = totalHosts - 2;
    firstHost = intToIPv4(networkInt + 1);
    lastHost = intToIPv4(broadcastInt - 1);
  }

  return {
    ip: octets.join("."),
    prefix,
    subnetMask: intToIPv4(maskInt),
    wildcardMask: intToIPv4(wildcardInt),
    networkAddress: intToIPv4(networkInt),
    broadcastAddress: intToIPv4(broadcastInt),
    firstHost,
    lastHost,
    totalHosts,
    usableHosts,
    cidr: `${intToIPv4(networkInt)}/${prefix}`,
  };
}

/* ---------- IPv6 ---------- */

function expandIPv6(str) {
  const input = String(str).trim();
  if (!input) return null;

  if ((input.match(/::/g) || []).length > 1) return null;

  let head, tail;
  if (input.includes("::")) {
    [head, tail] = input.split("::");
  } else {
    head = input;
    tail = null;
  }

  const headGroups = head === "" ? [] : head.split(":");
  const tailGroups = tail === null ? null : (tail === "" ? [] : tail.split(":"));

  for (const g of [...headGroups, ...(tailGroups || [])]) {
    if (!/^[0-9a-fA-F]{1,4}$/.test(g)) return null;
  }

  let groups;
  if (tailGroups === null) {
    if (headGroups.length !== 8) return null;
    groups = headGroups;
  } else {
    const missing = 8 - headGroups.length - tailGroups.length;
    if (missing < 0) return null;
    groups = [...headGroups, ...Array(missing).fill("0"), ...tailGroups];
  }

  if (groups.length !== 8) return null;
  return groups.map((g) => g.padStart(4, "0").toLowerCase());
}

function compressIPv6(groups) {
  const hex = groups.map((g) => parseInt(g, 16).toString(16));

  let bestStart = -1, bestLen = 0;
  let curStart = -1, curLen = 0;
  for (let i = 0; i < hex.length; i++) {
    if (hex[i] === "0") {
      if (curStart === -1) curStart = i;
      curLen++;
      if (curLen > bestLen) { bestLen = curLen; bestStart = curStart; }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }

  if (bestLen < 2) return hex.join(":");

  const before = hex.slice(0, bestStart);
  const after = hex.slice(bestStart + bestLen);
  return `${before.join(":")}::${after.join(":")}`.replace(/^:([^:])/, "::$1").replace(/:{3,}/, "::");
}

function groupsToBigInt(groups) {
  let result = 0n;
  for (const g of groups) result = (result << 16n) | BigInt(parseInt(g, 16));
  return result;
}

function bigIntToGroups(value) {
  const groups = [];
  let v = value;
  for (let i = 0; i < 8; i++) {
    groups.unshift((v & 0xffffn).toString(16).padStart(4, "0"));
    v >>= 16n;
  }
  return groups;
}

function calculateIPv6(addrStr, prefixStr) {
  const groups = expandIPv6(addrStr);
  if (!groups) return { error: `Invalid IPv6 address: "${addrStr}"` };

  const prefix = parsePrefix(prefixStr, 128);
  if (prefix === null) return { error: `Invalid prefix length: "${prefixStr}" (must be 0-128)` };

  const addrInt = groupsToBigInt(groups);
  const maskInt = prefix === 0 ? 0n : (((1n << 128n) - 1n) << BigInt(128 - prefix)) & ((1n << 128n) - 1n);
  const networkInt = addrInt & maskInt;
  const hostBits = 128 - prefix;
  const lastInt = networkInt | (hostBits === 0 ? 0n : ((1n << BigInt(hostBits)) - 1n));

  const expandedFull = groups.join(":");
  const networkGroups = bigIntToGroups(networkInt);
  const interfaceId = bigIntToGroups(addrInt & ((hostBits >= 64) ? 0xffffffffffffffffn : ((1n << BigInt(Math.min(hostBits, 64))) - 1n)))
    .slice(4)
    .join(":");

  return {
    address: compressIPv6(groups),
    expanded: expandedFull,
    prefix,
    networkPrefix: `${compressIPv6(networkGroups)}/${prefix}`,
    networkAddressExpanded: networkGroups.join(":"),
    firstAddress: compressIPv6(bigIntToGroups(networkInt)),
    lastAddress: compressIPv6(bigIntToGroups(lastInt)),
    totalAddresses: hostBits > 64 ? `2^${hostBits} (exceeds safe integer display)` : (2 ** hostBits).toLocaleString(),
    interfaceId: hostBits <= 64 ? interfaceId : "n/a (prefix shorter than /64)",
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculateIPv4, calculateIPv6, parseIPv4, expandIPv6, compressIPv6 };
}

/* ---------- DOM wiring ---------- */

function renderResult(container, fields) {
  container.innerHTML = "";
  fields.forEach(([label, value]) => {
    const item = document.createElement("div");
    item.className = "result-item";
    item.innerHTML = `<div class="label">${label}</div><div class="value">${value}</div>`;
    container.appendChild(item);
  });
}

function initSubnetCalculator() {
  const v4Form = document.getElementById("ipv4-form");
  const v6Form = document.getElementById("ipv6-form");
  if (!v4Form && !v6Form) return;

  if (v4Form) {
    const errorEl = document.getElementById("ipv4-error");
    const resultEl = document.getElementById("ipv4-result");
    v4Form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ip = document.getElementById("ipv4-address").value;
      const prefix = document.getElementById("ipv4-prefix").value;
      const result = calculateIPv4(ip, prefix);

      if (result.error) {
        errorEl.textContent = result.error;
        errorEl.classList.add("visible");
        resultEl.innerHTML = "";
        return;
      }

      errorEl.classList.remove("visible");
      renderResult(resultEl, [
        ["Network Address", result.networkAddress],
        ["Broadcast Address", result.broadcastAddress],
        ["Subnet Mask", result.subnetMask],
        ["Wildcard Mask", result.wildcardMask],
        ["CIDR", result.cidr],
        ["Usable Host Range", `${result.firstHost} – ${result.lastHost}`],
        ["Total Addresses", result.totalHosts.toLocaleString()],
        ["Usable Hosts", result.usableHosts.toLocaleString()],
      ]);
    });
  }

  if (v6Form) {
    const errorEl = document.getElementById("ipv6-error");
    const resultEl = document.getElementById("ipv6-result");
    v6Form.addEventListener("submit", (e) => {
      e.preventDefault();
      const addr = document.getElementById("ipv6-address").value;
      const prefix = document.getElementById("ipv6-prefix").value;
      const result = calculateIPv6(addr, prefix);

      if (result.error) {
        errorEl.textContent = result.error;
        errorEl.classList.add("visible");
        resultEl.innerHTML = "";
        return;
      }

      errorEl.classList.remove("visible");
      renderResult(resultEl, [
        ["Compressed Address", result.address],
        ["Expanded Address", result.expanded],
        ["Network Prefix", result.networkPrefix],
        ["First Address", result.firstAddress],
        ["Last Address", result.lastAddress],
        ["Total Addresses", result.totalAddresses],
        ["Interface ID", result.interfaceId],
      ]);
    });
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", initSubnetCalculator);
}
