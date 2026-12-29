---

#### File 4: `README.md`
```markdown
# 5G Call Flows Game (`5gCallFlowsGame`)

An interactive static web application for learning **3GPP TS 23.502 5G Standalone (SA)** signaling procedures across Registration, Session Management, Paging, and Handovers.

## Supported 3GPP Call Flows
1. **Initial Registration (Attach)** — `TS 23.502 § 4.2.2.2.2`
2. **Mobility Registration Update (TAU)** — `TS 23.502 § 4.2.2.2.2`
3. **UE-Initiated Deregistration (Detach)** — `TS 23.502 § 4.2.2.3.2`
4. **Network-Triggered Service Request (Paging)** — `TS 23.502 § 4.2.3.3`
5. **UE-Triggered Service Request** — `TS 23.502 § 4.2.3.2`
6. **PDU Session Establishment** — `TS 23.502 § 4.3.2.2.1`
7. **PDU Session Modification (Dedicated QoS)** — `TS 23.502 § 4.3.3.2`
8. **PDU Session Release** — `TS 23.502 § 4.3.4.2`
9. **Xn-Based Inter-gNB Handover** — `TS 23.502 § 4.9.1.2`
10. **N2-Based Inter-gNB Handover (Inter-AMF)** — `TS 23.502 § 4.9.1.3`

## Run Locally with Docker
```bash
docker build -t 5gcallflowsgame:latest .
docker run -d -p 8080:80 --name 5g-callflows-game 5gcallflowsgame:latest
