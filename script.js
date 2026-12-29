const NODE_STYLES = {
  UE: "bg-indigo-950/90 text-indigo-300 border-indigo-700/70",
  gNB: "bg-sky-950/90 text-sky-300 border-sky-700/70",
  "S-gNB": "bg-sky-950/90 text-sky-300 border-sky-700/70",
  "T-gNB": "bg-blue-950/90 text-blue-300 border-blue-700/70",
  AMF: "bg-cyan-950/90 text-cyan-300 border-cyan-700/70",
  "S-AMF": "bg-cyan-950/90 text-cyan-300 border-cyan-700/70",
  "T-AMF": "bg-teal-950/90 text-teal-300 border-teal-700/70",
  AUSF: "bg-teal-950/90 text-teal-300 border-teal-700/70",
  UDM: "bg-emerald-950/90 text-emerald-300 border-emerald-700/70",
  SMF: "bg-purple-950/90 text-purple-300 border-purple-700/70",
  UPF: "bg-rose-950/90 text-rose-300 border-rose-700/70",
  PCF: "bg-amber-950/90 text-amber-300 border-amber-700/70"
};

const callFlows = {
  initial_registration: {
    category: "registration",
    title: "1. Initial Registration (Attach)",
    spec: "3GPP TS 23.502 § 4.2.2.2.2",
    completionState: "5GMM-REGISTERED",
    tip: "Initial Registration establishes RRC (Access Stratum), authenticates SUCI via 5G-AKA, activates NAS ciphering/integrity, registers serving AMF in UDM, and assigns a 5G-GUTI.",
    nodes: ["UE", "gNB", "AMF", "AUSF", "UDM", "PCF"],
    steps: [
      {
        step: 1,
        phase: "Phase 1: RRC Setup",
        from: "UE",
        to: "gNB",
        protocol: "RRC",
        message: "RRCSetupRequest",
        ies: "UE-Identity (Random Value), EstablishmentCause (mo-Signalling)",
        context: "After cell search (SSB) and MIB/SIB1 acquisition, the UE initiates a radio connection over CCCH.",
        explanation: "The UE sends RRCSetupRequest to establish Signalling Radio Bearer 1 (SRB1).",
        options: ["RRCSetupRequest", "Registration Request (NAS)", "Authentication Request", "Service Request"]
      },
      {
        step: 2,
        phase: "Phase 1: RRC Setup",
        from: "gNB",
        to: "UE",
        protocol: "RRC",
        message: "RRCSetup",
        ies: "RadioBearerConfig (SRB1), MasterCellGroup",
        context: "The gNB allocates SRB1 resources so the UE can transmit NAS signaling.",
        explanation: "The gNB responds with RRCSetup configuring SRB1.",
        options: ["RRCSetup", "RRCReconfiguration", "Security Mode Command", "Initial Context Setup Request"]
      },
      {
        step: 3,
        phase: "Phase 2: Initial NAS",
        from: "UE",
        to: "gNB",
        protocol: "RRC + NAS",
        message: "RRCSetupComplete + Registration Request",
        ies: "5GS Registration Type (Initial), SUCI, Requested NSSAI, UE Security Capabilities",
        context: "SRB1 is established. The UE confirms RRC setup and piggybacks its first 5GC NAS message with its concealed SUCI.",
        explanation: "RRCSetupComplete encapsulates the Initial NAS Registration Request.",
        options: ["RRCSetupComplete + Registration Request", "Identity Response", "Registration Complete", "UL NAS Transport"]
      },
      {
        step: 4,
        phase: "Phase 2: Initial NAS",
        from: "gNB",
        to: "AMF",
        protocol: "NGAP (N2)",
        message: "Initial UE Message (Registration Request)",
        ies: "RAN UE NGAP ID, NAS-PDU, User Location Information (NR CGI, TAI), RRC Establishment Cause",
        context: "The gNB selects an AMF and forwards the NAS Registration Request over N2.",
        explanation: "NGAP Initial UE Message creates the N2 signaling association for this UE on the AMF.",
        options: ["Initial UE Message (Registration Request)", "Uplink NAS Transport", "Path Switch Request", "Initial Context Setup Response"]
      },
      {
        step: 5,
        phase: "Phase 3: 5G-AKA Authentication",
        from: "AMF",
        to: "AUSF",
        protocol: "SBI (N12 HTTP/2)",
        message: "Nausf_UEAuthentication_Authenticate Request",
        ies: "SUCI, Serving Network Name (5G:mnc.mcc.3gppnetwork.org)",
        context: "The AMF invokes the AUSF authentication service to verify the subscriber.",
        explanation: "AMF sends SUCI and Serving Network Name to AUSF over N12.",
        options: ["Nausf_UEAuthentication_Authenticate Request", "Nudm_SDM_Get Request", "Npcf_AMPolicyControl_Create", "Nsmf_PDUSession_CreateSMContext"]
      },
      {
        step: 6,
        phase: "Phase 3: 5G-AKA Authentication",
        from: "AUSF",
        to: "UDM",
        protocol: "SBI (N13 HTTP/2)",
        message: "Nudm_UEAuthentication_Get Request",
        ies: "SUCI, Serving Network Name",
        context: "The AUSF requests SUCI de-concealment (via SIDF) and 5G-AKA authentication vectors from UDM/ARPF.",
        explanation: "UDM de-conceals SUCI into SUPI and returns RAND, AUTN, XRES*, and K_AUSF.",
        options: ["Nudm_UEAuthentication_Get Request", "Nudm_UECM_Registration", "Authentication Reject", "Nsmf_PDUSession_UpdateSMContext"]
      },
      {
        step: 7,
        phase: "Phase 3: 5G-AKA Authentication",
        from: "AMF",
        to: "UE",
        protocol: "NAS (via gNB)",
        message: "Authentication Request (RAND, AUTN)",
        ies: "ngKSI, ABBA, RAND, AUTN",
        context: "The AMF sends the 5G-AKA challenge parameters to the UE's USIM.",
        explanation: "The USIM verifies AUTN to authenticate the network and computes RES*.",
        options: ["Authentication Request (RAND, AUTN)", "NAS Security Mode Command", "Identity Request", "RRCReconfiguration"]
      },
      {
        step: 8,
        phase: "Phase 3: 5G-AKA Authentication",
        from: "UE",
        to: "AMF",
        protocol: "NAS (via gNB)",
        message: "Authentication Response (RES*)",
        ies: "Authentication Response Parameter (RES*)",
        context: "The UE returns RES* to the AMF, which forwards it to the AUSF to confirm mutual authentication.",
        explanation: "AUSF verifies HRES* == HXRES* and returns SUPI + K_SEAF to the AMF.",
        options: ["Authentication Response (RES*)", "NAS Security Mode Complete", "Registration Accept", "Service Accept"]
      },
      {
        step: 9,
        phase: "Phase 4: NAS Security",
        from: "AMF",
        to: "UE",
        protocol: "NAS (via gNB)",
        message: "NAS Security Mode Command",
        ies: "Selected NAS Security Algorithms (NEA, NIA), ngKSI, Replayed UE Security Capabilities",
        context: "With K_AMF derived, the AMF activates NAS encryption and integrity protection.",
        explanation: "UE verifies the NAS MAC and responds with ciphered & integrity-protected NAS Security Mode Complete.",
        options: ["NAS Security Mode Command", "AS Security Mode Command", "Registration Accept", "Configuration Update Command"]
      },
      {
        step: 10,
        phase: "Phase 5: UDM & PCF Subscription",
        from: "AMF",
        to: "UDM",
        protocol: "SBI (N8/N10 HTTP/2)",
        message: "Nudm_UECM_Registration + SDM_Get",
        ies: "SUPI, AMF Instance ID, Access Type (3GPP), Subscribed S-NSSAIs, UE-AMBR",
        context: "The AMF registers itself as the serving AMF in UDM and downloads subscription profile and AM policies (from PCF).",
        explanation: "UDM stores the serving AMF ID and returns subscribed slices and AMBR.",
        options: ["Nudm_UECM_Registration + SDM_Get", "Nausf_UEAuthentication_Authenticate", "PFCP Session Establishment", "Handover Request"]
      },
      {
        step: 11,
        phase: "Phase 6: Context Setup & Accept",
        from: "AMF",
        to: "gNB",
        protocol: "NGAP + NAS",
        message: "Initial Context Setup Request (Registration Accept)",
        ies: "KgNB Security Key, UE Security Capabilities, Allowed NSSAI, NAS Registration Accept (5G-GUTI, TAI List)",
        context: "AMF establishes the UE security context in the gNB and encapsulates NAS Registration Accept.",
        explanation: "gNB activates AS security (RRC/UP encryption) with the UE and forwards Registration Accept.",
        options: ["Initial Context Setup Request (Registration Accept)", "UE Context Release Command", "PDU Session Resource Setup Request", "Path Switch Request"]
      },
      {
        step: 12,
        phase: "Phase 6: Context Setup & Accept",
        from: "UE",
        to: "AMF",
        protocol: "NAS (via gNB)",
        message: "Registration Complete",
        ies: "NAS Message Container (Acknowledgement of 5G-GUTI)",
        context: "The UE stores its new 5G-GUTI and Allowed NSSAI, and confirms registration completion.",
        explanation: "The UE is now in 5GMM-REGISTERED state and ready to establish PDU sessions.",
        options: ["Registration Complete", "RRCReconfigurationComplete", "Service Accept", "Deregistration Accept"]
      }
    ]
  },

  mobility_registration: {
    category: "registration",
    title: "2. Mobility Registration Update (TAU)",
    spec: "3GPP TS 23.502 § 4.2.2.2.2",
    completionState: "5GMM-REGISTERED (NEW TAI LIST)",
    tip: "Triggered when an idle UE moves into a Tracking Area (TAI) not in its current TAI List, or when its Periodic Registration Timer (T3512) expires.",
    nodes: ["UE", "gNB", "T-AMF", "S-AMF", "UDM", "PCF"],
    steps: [
      {
        step: 1,
        phase: "Phase 1: Registration Update Request",
        from: "UE",
        to: "T-AMF",
        protocol: "NAS (via gNB)",
        message: "Registration Request (Mobility Update)",
        ies: "5GS Registration Type (Mobility Registration Updating), 5G-GUTI, Last Visited Registered TAI",
        context: "The UE enters a new Tracking Area outside its assigned TAI List and sends a Registration Request with its old 5G-GUTI.",
        explanation: "The gNB routes the message to the Target AMF (T-AMF) serving the new Tracking Area.",
        options: ["Registration Request (Mobility Update)", "Service Request", "PDU Session Establishment Request", "Path Switch Request"]
      },
      {
        step: 2,
        phase: "Phase 2: UE Context Transfer",
        from: "T-AMF",
        to: "S-AMF",
        protocol: "SBI (N14 HTTP/2)",
message: "Namf_Communication_UEContextTransfer Request",
ies: "5G-GUTI, Integrity-Protected Registration Request, Reason (Mobility Update)",
context: "Target AMF does not have this UE's context. Using the GUAMI in the 5G-GUTI, it queries the old Source AMF (S-AMF).",
explanation: "S-AMF verifies the NAS integrity MAC of the UE's Registration Request and returns SUPI, security context, and active PDU Session IDs.",
options: ["Namf_Communication_UEContextTransfer Request", "Nudm_UEAuthentication_Get Request", "Nsmf_PDUSession_CreateSMContext", "Handover Required"]
},
{
step: 3,
phase: "Phase 3: UDM Serving AMF Update",
from: "T-AMF",
to: "UDM",
protocol: "SBI (N8 HTTP/2)",
message: "Nudm_UECM_Registration Request",
ies: "SUPI, Target AMF Instance ID, Access Type (3GPP)",
context: "Target AMF registers itself as the new serving AMF in UDM, which triggers UDM to deregister the old S-AMF.",
explanation: "UDM updates the serving AMF record and sends Nudm_UECM_DeregistrationNotification to S-AMF.",
options: ["Nudm_UECM_Registration Request", "Nausf_UEAuthentication_Authenticate", "PFCP Session Modification", "Initial Context Setup Request"]
},
{
step: 4,
phase: "Phase 4: New 5G-GUTI & TAI List",
from: "T-AMF",
to: "UE",
protocol: "NAS (via gNB)",
message: "Registration Accept (New 5G-GUTI & TAI List)",
ies: "New 5G-GUTI, New TAI List, Allowed NSSAI, PDU Session Status",
context: "After creating AM policy association with PCF, Target AMF assigns a new 5G-GUTI and updated TAI List to the UE.",
explanation: "The UE updates its 5G-GUTI and TAI list, replying with Registration Complete.",
options: ["Registration Accept (New 5G-GUTI & TAI List)", "Service Accept", "Authentication Request", "Deregistration Accept"]
}
]
},
deregistration: {
category: "registration",
title: "3. UE-Initiated Deregistration (Detach)",
spec: "3GPP TS 23.502 § 4.2.2.3.2",
completionState: "5GMM-DEREGISTERED",
tip: "Gracefully releases all active PDU sessions, N4 PFCP rules, N7 policies, and N2/RRC contexts when a user powers off or enables Airplane Mode.",
nodes: ["UE", "gNB", "AMF", "SMF", "UPF", "PCF"],
steps: [
{
step: 1,
phase: "Phase 1: Detach Request",
from: "UE",
to: "AMF",
protocol: "NAS (via gNB)",
message: "Deregistration Request (Switch-off)",
ies: "Deregistration Type (Switch-off / Normal), Access Type, 5G-GUTI",
context: "The user enables Airplane Mode. The UE initiates detach from the 5G network.",
explanation: "UE sends NAS Deregistration Request carrying its 5G-GUTI.",
options: ["Deregistration Request (Switch-off)", "PDU Session Release Request", "RRCRelease", "Service Request"]
},
{
step: 2,
phase: "Phase 2: Release SM Contexts",
from: "AMF",
to: "SMF",
protocol: "SBI (N11 HTTP/2)",
message: "Nsmf_PDUSession_ReleaseSMContext Request",
ies: "SUPI, PDU Session ID, Release Cause (UE Deregistration)",
context: "AMF instructs all SMFs managing active PDU sessions for this UE to tear down session resources.",
explanation: "SMF initiates N4 PFCP Session Deletion with UPF and terminates N7 policy association with PCF.",
options: ["Nsmf_PDUSession_ReleaseSMContext Request", "Nsmf_PDUSession_CreateSMContext Request", "Nudm_SDM_Get", "Path Switch Request"]
},
{
step: 3,
phase: "Phase 3: Delete N4 User Plane",
from: "SMF",
to: "UPF",
protocol: "PFCP (N4)",
message: "PFCP Session Deletion Request",
ies: "F-SEID (UPF Session Endpoint ID)",
context: "SMF commands UPF to delete the PFCP session, freeing the UE IP address and GTP-U TEIDs.",
explanation: "UPF deletes all PDRs/FARs/QERs and replies with PFCP Session Deletion Response.",
options: ["PFCP Session Deletion Request", "PFCP Session Establishment Request", "PFCP Session Modification Request", "GTP-U End Marker"]
},
{
step: 4,
phase: "Phase 4: Release N2 & RRC",
from: "AMF",
to: "gNB",
protocol: "NGAP (N2)",
message: "UE Context Release Command",
ies: "UE NGAP IDs, Cause (NAS: Deregister)",
context: "After sending Deregistration Accept (if not switch-off), AMF instructs gNB to release radio and N2 resources.",
explanation: "gNB sends RRCRelease to the UE and confirms with NGAP UE Context Release Complete.",
options: ["UE Context Release Command", "Initial Context Setup Request", "Handover Command", "Paging"]
}
]
},
network_service_request: {
category: "registration",
title: "4. Network-Triggered Service Request (Paging)",
spec: "3GPP TS 23.502 § 4.2.3.3",
completionState: "5GMM-CONNECTED (DL DATA DELIVERED)",
tip: "When downlink data arrives at the UPF for a CM-IDLE UE, the UPF buffers packets and notifies the SMF -> AMF to page the UE across all gNBs in its Registration Area.",
nodes: ["UE", "gNB", "AMF", "SMF", "UPF", "UDM"],
steps: [
{
step: 1,
phase: "Phase 1: Downlink Data Notification",
from: "UPF",
to: "SMF",
protocol: "PFCP (N4)",
message: "PFCP Session Report Request (Downlink Data Report)",
ies: "Report Type (DLDR), PDR ID, QFI (QoS Flow Identifier)",
context: "Downlink packets arrive at the UPF for an idle UE whose N3 tunnel is currently deactivated. UPF buffers the packets.",
explanation: "UPF notifies SMF via PFCP Session Report Request that downlink data has arrived.",
options: ["PFCP Session Report Request (Downlink Data Report)", "PFCP Session Deletion Request", "Nsmf_PDUSession_CreateSMContext", "Initial UE Message"]
},
{
step: 2,
phase: "Phase 2: Request Paging via AMF",
from: "SMF",
to: "AMF",
protocol: "SBI (N11 HTTP/2)",
message: "Namf_Communication_N1N2MessageTransfer",
ies: "SUPI, PDU Session ID, ARP (Allocation and Retention Priority), Paging Policy Indication",
context: "SMF asks the AMF to page the UE so the N3 user plane tunnel can be re-established.",
explanation: "AMF determines the UE is in CM-IDLE and prepares NGAP Paging messages for all gNBs in the UE's TAI List.",
options: ["Namf_Communication_N1N2MessageTransfer", "Nausf_UEAuthentication_Authenticate", "Nudm_UECM_Registration", "Handover Request"]
},
{
step: 3,
phase: "Phase 3: NGAP & RRC Paging",
from: "AMF",
to: "gNB",
protocol: "NGAP (N2)",
message: "NGAP Paging",
ies: "UE Paging Identity (5G-S-TMSI), TAI List for Paging, Paging DRX",
context: "AMF sends NGAP Paging to every gNB serving the Tracking Areas in the UE's Registration Area.",
explanation: "The gNB broadcasts RRC Paging over the air interface during the UE's Paging Occasion (PO).",
options: ["NGAP Paging", "Initial Context Setup Request", "UE Context Release Command", "Path Switch Request"]
},
{
step: 4,
phase: "Phase 4: UE Responds with Service Request",
from: "UE",
to: "AMF",
protocol: "NAS (via gNB)",
message: "Service Request",
ies: "5G-S-TMSI, Service Type (Mobile Terminated Services)",
context: "The UE decodes its 5G-S-TMSI in the RRC Paging message, establishes RRC, and replies with NAS Service Request.",
explanation: "AMF then restores the N2/N3 bearers via Initial Context Setup Request, allowing UPF to flush buffered downlink packets.",
options: ["Service Request", "Registration Request", "Deregistration Request", "Authentication Response"]
}
]
},
ue_service_request: {
category: "session",
title: "5. UE-Triggered Service Request",
spec: "3GPP TS 23.502 § 4.2.3.2",
completionState: "5GMM-CONNECTED (N3 TUNNEL ACTIVE)",
tip: "Used when a registered CM-IDLE UE has pending uplink data and needs to reactivate its radio bearers and N3 GTP-U user plane tunnels.",
nodes: ["UE", "gNB", "AMF", "SMF", "UPF", "UDM"],
steps: [
{
step: 1,
phase: "Phase 1: RRC Setup",
from: "UE",
to: "gNB",
protocol: "RRC",
message: "RRCSetupRequest",
ies: "EstablishmentCause (mo-Data)",
context: "The UE is in CM-IDLE state and has uplink application data ready to transmit.",
explanation: "UE establishes SRB1 via RRCSetupRequest -> RRCSetup.",
options: ["RRCSetupRequest", "Service Request", "PDU Session Establishment Request", "Registration Complete"]
},
{
step: 2,
phase: "Phase 2: NAS Service Request",
from: "UE",
to: "AMF",
protocol: "RRC + NGAP + NAS",
message: "Service Request (Uplink Data Status)",
ies: "5G-S-TMSI, Service Type (Data), Uplink Data Status (PDU Session IDs to activate)",
context: "Inside RRCSetupComplete -> NGAP Initial UE Message, the UE sends integrity-protected NAS Service Request.",
explanation: "Uplink Data Status indicates which PDU sessions require User Plane (N3) reactivation.",
options: ["Service Request (Uplink Data Status)", "Registration Request", "PDU Session Modification Request", "Identity Response"]
},
{
step: 3,
phase: "Phase 3: Activate User Plane in SMF",
from: "AMF",
to: "SMF",
protocol: "SBI (N11 HTTP/2)",
message: "Nsmf_PDUSession_UpdateSMContext Request",
ies: "PDU Session ID, Operation Type (UP Activate), UE Location Info",
context: "AMF asks SMF to activate the N3 user plane resources for the indicated PDU Session.",
explanation: "SMF retrieves UPF's Uplink N3 GTP-U TEID and returns N2 SM Information to AMF.",
options: ["Nsmf_PDUSession_UpdateSMContext Request", "Nsmf_PDUSession_ReleaseSMContext Request", "Nausf_UEAuthentication_Authenticate", "Nudm_SDM_Get"]
},
{
step: 4,
phase: "Phase 4: N2 Context & DRB Setup",
from: "AMF",
to: "gNB",
protocol: "NGAP + NAS",
message: "Initial Context Setup Request (Service Accept)",
ies: "KgNB Key, UPF UL N3 TEID, QoS Flow List, NAS Service Accept",
context: "AMF sets up AS security and N3 uplink tunnel parameters at the gNB.",
explanation: "gNB configures DRBs via RRCReconfiguration and sends its new Downlink N3 TEID back in Initial Context Setup Response.",
options: ["Initial Context Setup Request (Service Accept)", "UE Context Release Command", "Handover Required", "NGAP Paging"]
},
{
step: 5,
phase: "Phase 5: Update UPF Downlink TEID",
from: "SMF",
to: "UPF",
protocol: "PFCP (N4)",
message: "PFCP Session Modification Request (gNB DL TEID)",
ies: "F-SEID, Update FAR (Outer Header Creation: gNB IP + DL TEID)",
context: "SMF updates the UPF's Forwarding Action Rule with the gNB's newly allocated Downlink TEID.",
explanation: "Bidirectional N3 GTP-U traffic is now restored.",
options: ["PFCP Session Modification Request (gNB DL TEID)", "PFCP Session Deletion Request", "PFCP Session Establishment Request", "Registration Complete"]
}
]
},
pdu_session: {
category: "session",
title: "6. PDU Session Establishment",
spec: "3GPP TS 23.502 § 4.3.2.2.1",
completionState: "PDU SESSION ACTIVE (UE IP ASSIGNED)",
tip: "Establishes an end-to-end data pipe (DRB + N3 GTP-U tunnel) between the UE and Data Network (DNN), allocating a UE IP address and QoS Flows (5QI).",
nodes: ["UE", "gNB", "AMF", "SMF", "UPF", "PCF"],
steps: [
{
step: 1,
phase: "Phase 1: Session Request",
from: "UE",
to: "AMF",
protocol: "NAS (UL NAS Transport)",
message: "PDU Session Establishment Request",
ies: "PDU Session ID, Request Type (Initial Request), DNN (internet), S-NSSAI, SSC Mode",
context: "Already registered, the UE requests a data session for DNN 'internet' inside UL NAS Transport.",
explanation: "AMF uses S-NSSAI and DNN to query NRF and select an appropriate SMF.",
options: ["PDU Session Establishment Request", "Registration Request", "Service Request", "PDU Session Release Request"]
},
{
step: 2,
phase: "Phase 2: SMF Context Creation",
from: "AMF",
to: "SMF",
protocol: "SBI (N11 HTTP/2)",
message: "Nsmf_PDUSession_CreateSMContext Request",
ies: "SUPI, DNN, S-NSSAI, PDU Session ID, N1 SM Container (PDU Session Establishment Request)",
context: "AMF forwards the SM NAS request to the selected SMF over N11.",
explanation: "SMF fetches SM subscription data from UDM (Nudm_SDM_Get).",
options: ["Nsmf_PDUSession_CreateSMContext Request", "Nausf_UEAuthentication_Authenticate", "Namf_Communication_N1N2MessageTransfer", "Nudm_UECM_Registration"]
},
{
step: 3,
phase: "Phase 3: SM Policy Association",
from: "SMF",
to: "PCF",
protocol: "SBI (N7 HTTP/2)",
message: "Npcf_SMPolicyControl_Create Request",
ies: "SUPI, PDU Session ID, DNN, S-NSSAI, Subscribed Session-AMBR, Default 5QI",
context: "SMF contacts PCF to obtain PCC rules, default QoS parameters (5QI/ARP), and charging rules.",
explanation: "PCF returns authorized Session-AMBR and PCC rules.",
options: ["Npcf_SMPolicyControl_Create Request", "Npcf_AMPolicyControl_Create Request", "PFCP Session Establishment Request", "Initial Context Setup Request"]
},
{
step: 4,
phase: "Phase 4: N4 Tunnel & UE IP Allocation",
from: "SMF",
to: "UPF",
protocol: "PFCP (N4)",
message: "PFCP Session Establishment Request",
ies: "Create PDR (Packet Detection Rule), Create FAR, Create QER, UE IP Allocation Request",
context: "SMF selects a UPF and instructs it to allocate an Uplink N3 GTP-U TEID and install packet forwarding rules.",
explanation: "UPF responds with PFCP Session Establishment Response containing UPF's Uplink N3 TEID and allocated UE IP.",
options: ["PFCP Session Establishment Request", "PFCP Session Deletion Request", "GTPv2-C Create Session Request", "PDU Session Resource Setup Request"]
},
{
step: 5,
phase: "Phase 5: N1/N2 Message Transfer",
from: "SMF",
to: "AMF",
protocol: "SBI (N11 HTTP/2)",
message: "Namf_Communication_N1N2MessageTransfer",
ies: "N2 SM Info (UPF UL TEID, QFI, 5QI), N1 SM Container (PDU Session Establishment Accept + UE IP)",
context: "SMF passes the N2 tunnel info for the gNB and N1 Accept message for the UE back to AMF.",
explanation: "AMF forwards both containers to the gNB via NGAP.",
options: ["Namf_Communication_N1N2MessageTransfer", "Nsmf_PDUSession_ReleaseSMContext", "Initial UE Message", "Nudm_UEAuthentication_Get"]
},
{
step: 6,
phase: "Phase 6: N2 & Radio Bearer Setup",
from: "AMF",
to: "gNB",
protocol: "NGAP (N2)",
message: "PDU Session Resource Setup Request",
ies: "PDU Session ID, NAS-PDU (Establishment Accept), N2 SM Info (UPF UL TEID, QoS Profile)",
context: "AMF instructs the gNB to establish radio resources for the new PDU session.",
explanation: "gNB maps the QoS Flow (QFI) to a Data Radio Bearer (DRB) via RRCReconfiguration.",
options: ["PDU Session Resource Setup Request", "Initial Context Setup Request", "Handover Request", "UE Context Release Command"]
},
{
step: 7,
phase: "Phase 6: N2 & Radio Bearer Setup",
from: "gNB",
to: "UE",
protocol: "RRC + NAS",
message: "RRCReconfiguration (PDU Session Accept)",
ies: "DRB-ToAddModList, SDAP-Config (QFI-to-DRB mapping), NAS PDU Session Establishment Accept (UE IP)",
context: "gNB configures the Data Radio Bearer and delivers the assigned IP address to the UE.",
explanation: "UE can now transmit uplink user plane IP packets immediately.",
options: ["RRCReconfiguration (PDU Session Accept)", "RRCSetup", "Registration Accept", "NAS Security Mode Command"]
},
{
step: 8,
phase: "Phase 7: Downlink TEID Update",
from: "gNB",
to: "AMF",
protocol: "NGAP (N2)",
message: "PDU Session Resource Setup Response (DL TEID)",
ies: "PDU Session ID, N2 SM Info (gNB IP + Downlink N3 GTP-U TEID)",
context: "gNB reports its Downlink N3 GTP-U TEID to AMF -> SMF -> UPF (via PFCP Session Modification).",
explanation: "Once UPF receives the gNB's Downlink TEID, bidirectional user plane traffic is fully operational.",
options: ["PDU Session Resource Setup Response (DL TEID)", "Initial UE Message", "Path Switch Request", "Handover Notify"]
}
]
},
pdu_modification: {
category: "session",
title: "7. PDU Session Modification (Dedicated QoS)",
spec: "3GPP TS 23.502 § 4.3.3.2",
completionState: "DEDICATED QOS FLOW ACTIVE (5QI=1/2)",
tip: "Used when an application (such as a VoNR call via IMS/AF) requires a dedicated Guaranteed Bit Rate (GBR) QoS Flow with a specific 5QI and Packet Filter (TFT).",
nodes: ["UE", "gNB", "AMF", "SMF", "UPF", "PCF"],
steps: [
{
step: 1,
phase: "Phase 1: Policy Trigger (AF -> PCF -> SMF)",
from: "PCF",
to: "SMF",
protocol: "SBI (N7 HTTP/2)",
message: "Npcf_SMPolicyControl_UpdateNotify",
ies: "PCC Rule (5QI=1 Voice GBR, GFBR/MFBR, Packet Filter / SDF Template, ARP)",
context: "During a VoNR call setup, the P-CSCF (AF) requests dedicated media QoS from PCF, which pushes updated PCC rules to SMF.",
explanation: "SMF binds the new PCC rule to a new QoS Flow Identifier (QFI).",
options: ["Npcf_SMPolicyControl_UpdateNotify", "Nausf_UEAuthentication_Authenticate", "Nudm_UECM_Registration", "Initial UE Message"]
},
{
step: 2,
phase: "Phase 2: Update N4 Rules on UPF",
from: "SMF",
to: "UPF",
protocol: "PFCP (N4)",
message: "PFCP Session Modification Request (New QER/PDR)",
ies: "Create PDR (DL Packet Filter), Create QER (QFI, GBR/MBR enforcement)",
context: "SMF installs new Packet Detection Rules and QoS Enforcement Rules on the UPF for the dedicated QoS flow.",
explanation: "UPF confirms the rule installation via PFCP Session Modification Response.",
options: ["PFCP Session Modification Request (New QER/PDR)", "PFCP Session Deletion Request", "PFCP Heartbeat Request", "Path Switch Request"]
},
{
step: 3,
phase: "Phase 3: N2 & Radio QoS Setup",
from: "AMF",
to: "gNB",
protocol: "NGAP + NAS",
message: "PDU Session Resource Modify Request",
ies: "PDU Session ID, N2 SM Info (New QFI, 5QI=1, GBR QoS), NAS PDU Session Modification Command (QoS Rules)",
context: "After SMF calls Namf_Communication_N1N2MessageTransfer, AMF instructs gNB to add the new QoS flow.",
explanation: "gNB establishes a dedicated DRB via RRCReconfiguration and passes NAS PDU Session Modification Command to the UE.",
options: ["PDU Session Resource Modify Request", "PDU Session Resource Release Command", "UE Context Release Command", "Handover Request"]
},
{
step: 4,
phase: "Phase 4: UE & gNB Confirmation",
from: "UE",
to: "SMF",
protocol: "NAS -> N11",
message: "PDU Session Modification Command Ack",
ies: "PDU Session ID, Acknowledgement of Authorized QoS Rules",
context: "The UE installs the uplink Packet Filters mapped to the new QFI and acknowledges the modification.",
explanation: "Dedicated GBR voice/video packets now traverse the guaranteed QoS Flow.",
options: ["PDU Session Modification Command Ack", "Registration Complete", "Service Request", "Deregistration Request"]
}
]
},
pdu_release: {
category: "session",
title: "8. PDU Session Release (UE-Initiated)",
spec: "3GPP TS 23.502 § 4.3.4.2",
completionState: "PDU SESSION RELEASED",
tip: "Tears down a specific PDU Session while keeping the UE registered (5GMM-REGISTERED) on the network.",
nodes: ["UE", "gNB", "AMF", "SMF", "UPF", "PCF"],
steps: [
{
step: 1,
phase: "Phase 1: Release Request",
from: "UE",
to: "SMF",
protocol: "NAS -> N11",
message: "PDU Session Release Request",
ies: "PDU Session ID, Cause",
context: "The UE closes a specific data connection (e.g., IMS or tethering APN) and sends PDU Session Release Request via AMF.",
explanation: "AMF forwards the N1 SM container to SMF via Nsmf_PDUSession_UpdateSMContext.",
options: ["PDU Session Release Request", "Deregistration Request", "Service Request", "RRCSetupRequest"]
},
{
step: 2,
phase: "Phase 2: Delete N4 & N7 Sessions",
from: "SMF",
to: "UPF",
protocol: "PFCP (N4)",
message: "PFCP Session Deletion Request",
ies: "F-SEID",
context: "SMF instructs UPF to delete the N4 session and release the UE IP address and GTP-U TEIDs.",
explanation: "SMF also terminates the N7 SM policy association with PCF via Npcf_SMPolicyControl_Delete.",
options: ["PFCP Session Deletion Request", "PFCP Session Establishment Request", "PFCP Session Modification Request", "Initial Context Setup Request"]
},
{
step: 3,
phase: "Phase 3: Release RAN Resources",
from: "AMF",
to: "gNB",
protocol: "NGAP + NAS",
message: "PDU Session Resource Release Command",
ies: "PDU Session ID to Release, NAS PDU Session Release Command",
context: "SMF triggers Namf_Communication_N1N2MessageTransfer, and AMF commands gNB to release the DRBs for this PDU session.",
explanation: "gNB releases the DRB via RRCReconfiguration and forwards NAS PDU Session Release Command to the UE.",
options: ["PDU Session Resource Release Command", "UE Context Release Command", "Handover Required", "NGAP Paging"]
},
{
step: 4,
phase: "Phase 4: Release Complete",
from: "UE",
to: "SMF",
protocol: "NAS -> N11",
message: "PDU Session Release Complete",
ies: "PDU Session ID",
context: "The UE confirms deletion of the PDU session context, and SMF notifies AMF to release the SM Context.",
explanation: "The PDU session is removed while the UE remains registered in 5GMM-REGISTERED state.",
options: ["PDU Session Release Complete", "Registration Complete", "Authentication Response", "Path Switch Request"]
}
]
},
xn_handover: {
category: "mobility",
title: "9. Xn-Based Inter-gNB Handover",
spec: "3GPP TS 23.502 § 4.9.1.2",
completionState: "HANDOVER COMPLETE (N2 PATH SWITCHED)",
tip: "Used when Source gNB and Target gNB have a direct Xn interface and share the same AMF. Radio preparation occurs over Xn before N2 Path Switch updates the UPF.",
nodes: ["UE", "S-gNB", "T-gNB", "AMF", "SMF", "UPF"],
steps: [
{
step: 1,
phase: "Phase 1: Xn Preparation",
from: "S-gNB",
to: "T-gNB",
protocol: "XnAP (Xn-C)",
message: "Handover Request",
ies: "Target Cell ID, UE Context Info, PDU Session Resources (UPF UL TEID, QoS Profiles), KgNB*",
context: "Based on UE MeasurementReports (A3 event), Source gNB initiates handover directly with Target gNB over Xn.",
explanation: "Target gNB performs admission control and prepares radio resources.",
options: ["Handover Request", "Handover Required (N2)", "Path Switch Request", "Initial Context Setup Request"]
},
{
step: 2,
phase: "Phase 1: Xn Preparation",
from: "T-gNB",
to: "S-gNB",
protocol: "XnAP (Xn-C)",
message: "Handover Request Acknowledge",
ies: "Target-to-Source Transparent Container (RRCReconfiguration), Xn-U Data Forwarding TNL Info",
context: "Target gNB sends the target cell RRC configuration and Xn-U forwarding tunnel info back to Source gNB.",
explanation: "Source gNB begins forwarding buffered downlink packets to Target gNB over Xn-U.",
options: ["Handover Request Acknowledge", "Handover Command", "UE Context Release", "RRCSetup"]
},
{
step: 3,
phase: "Phase 2: Radio Handover Execution",
from: "S-gNB",
to: "UE",
protocol: "RRC",
message: "RRCReconfiguration (with Sync)",
ies: "reconfigurationWithSync (Target PCI, Frequency, New C-RNTI, Dedicated RACH Preamble)",
context: "Source gNB commands the UE to detach from the source cell and synchronize with the target cell.",
explanation: "UE performs Random Access (RACH) to Target gNB and replies with RRCReconfigurationComplete.",
options: ["RRCReconfiguration (with Sync)", "RRCRelease", "Registration Accept", "NGAP Paging"]
},
{
step: 4,
phase: "Phase 3: N2 Path Switch",
from: "T-gNB",
to: "AMF",
protocol: "NGAP (N2)",
message: "Path Switch Request",
ies: "Source AMF UE NGAP ID, PDU Session Resource To Be Switched DL List (T-gNB DL TEID)",
context: "Now serving the UE, Target gNB asks the AMF to switch the Downlink N3 GTP-U tunnel from S-gNB to T-gNB.",
explanation: "AMF forwards T-gNB's Downlink TEID to SMF via Nsmf_PDUSession_UpdateSMContext.",
options: ["Path Switch Request", "Initial UE Message", "Handover Notify", "Service Request"]
},
{
step: 5,
phase: "Phase 3: N2 Path Switch",
from: "SMF",
to: "UPF",
protocol: "PFCP (N4)",
message: "PFCP Session Modification Request (New DL TEID)",
ies: "Update FAR (T-gNB IP + T-gNB DL N3 TEID), Send End Marker Packets",
context: "SMF updates the UPF with Target gNB's Downlink TEID and instructs UPF to send GTP-U End Markers on the old path.",
explanation: "UPF switches downlink traffic to T-gNB; AMF sends Path Switch Request Ack and T-gNB releases S-gNB via Xn UE Context Release.",
options: ["PFCP Session Modification Request (New DL TEID)", "PFCP Session Deletion Request", "PFCP Session Establishment Request", "Deregistration Accept"]
}
]
},
n2_handover: {
category: "mobility",
title: "10. N2-Based Handover (Inter-AMF)",
spec: "3GPP TS 23.502 § 4.9.1.3",
completionState: "HANDOVER COMPLETE (AMF & N3 RELOCATED)",
tip: "Used when there is no Xn interface between gNBs or when the handover crosses AMF boundaries (requiring Source AMF to Target AMF context transfer).",
nodes: ["UE", "S-gNB", "S-AMF", "T-AMF", "T-gNB", "SMF"],
steps: [
{
step: 1,
phase: "Phase 1: Core Handover Trigger",
from: "S-gNB",
to: "S-AMF",
protocol: "NGAP (N2)",
message: "Handover Required",
ies: "Handover Type (Intra5GS), Cause, Target ID (Target gNB ID, TAI), Source-to-Target Transparent Container",
context: "Because no Xn interface exists to Target gNB, Source gNB asks the Core Network (S-AMF) to orchestrate the handover.",
explanation: "S-AMF selects Target AMF (T-AMF) based on the Target TAI.",
options: ["Handover Required", "Handover Request", "Path Switch Request", "Initial UE Message"]
},
{
step: 2,
phase: "Phase 2: Inter-AMF Context Transfer",
from: "S-AMF",
to: "T-AMF",
protocol: "SBI (N14 HTTP/2)",
message: "Namf_Communication_CreateUEContext Request",
ies: "SUPI, Security Context, Allowed NSSAI, Active PDU Sessions (SMF IDs), Source-to-Target Container",
context: "Source AMF transfers the UE's security and session contexts to Target AMF over N14.",
explanation: "T-AMF updates SMF (Nsmf_PDUSession_UpdateSMContext) to prepare user plane resources.",
options: ["Namf_Communication_CreateUEContext Request", "Nausf_UEAuthentication_Authenticate", "Nudm_UECM_Deregistration", "PFCP Session Deletion"]
},
{
step: 3,
phase: "Phase 3: Target RAN Preparation",
from: "T-AMF",
to: "T-gNB",
protocol: "NGAP (N2)",
message: "Handover Request",
ies: "PDU Session Resource Setup List (UPF UL TEID), UE Security Capabilities, Source-to-Target Container",
context: "Target AMF requests Target gNB to allocate radio bearers and N3 downlink tunnel endpoints.",
explanation: "T-gNB reserves resources and replies with Handover Request Acknowledge (carrying T-gNB DL TEID and RRCReconfiguration).",
options: ["Handover Request", "Initial Context Setup Request", "NGAP Paging", "UE Context Release Command"]
},
{
step: 4,
phase: "Phase 4: Handover Command to UE",
from: "S-AMF",
to: "S-gNB",
protocol: "NGAP (N2)",
message: "Handover Command",
ies: "Target-to-Source Transparent Container (RRCReconfiguration)",
context: "T-AMF passes the radio handover command back to S-AMF, which delivers it to Source gNB.",
explanation: "S-gNB transmits RRCReconfiguration to the UE, which synchronizes to T-gNB.",
options: ["Handover Command", "Path Switch Request Acknowledge", "Registration Accept", "Service Accept"]
},
{
step: 5,
phase: "Phase 5: Handover Notify & Completion",
from: "T-gNB",
to: "T-AMF",
protocol: "NGAP (N2)",
message: "Handover Notify",
ies: "User Location Information (New NR CGI, TAI)",
context: "Once the UE sends RRCReconfigurationComplete to Target gNB, T-gNB notifies Target AMF.",
explanation: "T-AMF instructs SMF -> UPF to switch downlink N3 traffic to T-gNB, and S-AMF releases S-gNB via UE Context Release Command.",
options: ["Handover Notify", "Path Switch Request", "Initial UE Message", "Registration Complete"]
}
]
}
};
let currentCategory = "all";
let currentFlowKey = "initial_registration";
let currentMode = "quiz";
let currentIndex = 0;
let score = 0;
let answeredCurrent = false;
function getCompletedFlows() {
  try {
    const raw = localStorage.getItem("5gCallFlowsCompleted");
    if (!raw) return new Array();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : new Array();
  } catch (e) {
    return new Array();
  }
}

function markFlowCompleted(flowKey) {
  const completed = getCompletedFlows();
  if (!completed.includes(flowKey)) {
    completed.push(flowKey);
    localStorage.setItem("5gCallFlowsCompleted", JSON.stringify(completed));
  }
  updateMasteryBadge();
}

function updateMasteryBadge() {
  const total = Object.keys(callFlows).length;
  const done = getCompletedFlows().length;
  document.getElementById("mastery-badge").textContent = "Mastered: " + done + " / " + total + " Flows";
}

function populateFlowSelector() {
  const selector = document.getElementById("flow-selector");
  const completed = getCompletedFlows();
  selector.innerHTML = "";

  const filteredEntries = Object.entries(callFlows).filter(
    ([, flow]) => currentCategory === "all" || flow.category === currentCategory
  );

  filteredEntries.forEach(([key, flow]) => {
    const opt = document.createElement("option");
    opt.value = key;
    const check = completed.includes(key) ? "✓ " : "";
    opt.textContent = check + flow.title + " (" + flow.spec.replace("3GPP TS 23.502 ", "") + ")";
    selector.appendChild(opt);
  });

  if (!filteredEntries.some(([k]) => k === currentFlowKey) && filteredEntries.length > 0) {
    currentFlowKey = filteredEntries.at(0).at(0);
  }
  selector.value = currentFlowKey;
}

function filterFlowsByCategory(category) {
  currentCategory = category;
  populateFlowSelector();
  changeFlow(currentFlowKey);
}

function setMode(mode) {
  currentMode = mode;
  const quizBtn = document.getElementById("mode-quiz-btn");
  const studyBtn = document.getElementById("mode-study-btn");

  if (mode === "quiz") {
    quizBtn.className = "px-3 py-1.5 text-xs font-bold rounded-lg bg-cyan-500 text-slate-950 transition";
    studyBtn.className = "px-3 py-1.5 text-xs font-bold rounded-lg text-slate-300 hover:text-white transition";
    document.getElementById("ladder-mode-label").textContent = "Interactive Sequence Ladder";
  } else {
    studyBtn.className = "px-3 py-1.5 text-xs font-bold rounded-lg bg-cyan-500 text-slate-950 transition";
    quizBtn.className = "px-3 py-1.5 text-xs font-bold rounded-lg text-slate-300 hover:text-white transition";
    document.getElementById("ladder-mode-label").textContent = "Study Mode (Click any step to inspect IEs)";
  }

  changeFlow(currentFlowKey);
}

function changeFlow(flowKey) {
  currentFlowKey = flowKey;
  currentIndex = 0;
  score = 0;
  document.getElementById("ladder-container").innerHTML = "";
  renderNodeHeaders();

  if (currentMode === "study") {
    renderStudyMode();
  } else {
    renderQuizStep();
  }
}

function renderNodeHeaders() {
  const flow = callFlows[currentFlowKey];
  const headerContainer = document.getElementById("nodes-header");
  document.getElementById("spec-reference").textContent = flow.spec;
  document.getElementById("flow-tip").innerHTML = '<strong class="text-slate-200">3GPP Architecture Note:</strong> ' + flow.tip;

  headerContainer.innerHTML = flow.nodes
    .map(name => '<div class="' + (NODE_STYLES[name] || 'bg-slate-800 text-slate-200 border-slate-700') + ' border py-1.5 rounded truncate px-1">' + name + '</div>')
    .join("");
}

function renderStudyMode() {
  const flow = callFlows[currentFlowKey];
  document.getElementById("step-counter").textContent = flow.steps.length + " Steps";
  document.getElementById("score-counter").textContent = "STUDY";

  const container = document.getElementById("ladder-container");
  container.innerHTML = "";

  flow.steps.forEach((stepData, idx) => {
    const row = createLadderElement(stepData, true);
    row.onclick = () => inspectStudyStep(idx);
    container.appendChild(row);
  });

  inspectStudyStep(0);
}

function inspectStudyStep(idx) {
  const flow = callFlows[currentFlowKey];
  const stepData = flow.steps[idx];

  document.querySelectorAll("#ladder-container > div").forEach((el, i) => {
    el.classList.toggle("border-cyan-500", i === idx);
    el.classList.toggle("bg-slate-900", i === idx);
  });

  const quizCard = document.getElementById("quiz-card");
  quizCard.innerHTML =
    '<div class="inline-block px-2.5 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono mb-3">' + stepData.phase + '</div>' +
    '<h2 class="text-lg font-bold text-white mb-1">Step ' + stepData.step + ': ' + stepData.message + '</h2>' +
    '<div class="text-xs font-mono text-slate-400 mb-4">' + stepData.from + ' → ' + stepData.to + ' • Interface/Protocol: <span class="text-cyan-300">' + stepData.protocol + '</span></div>' +
    '<div class="space-y-3 text-sm">' +
      '<div class="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5">' +
        '<div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Procedure Context</div>' +
        '<p class="text-slate-200 leading-relaxed">' + stepData.context + '</p>' +
      '</div>' +
      '<div class="bg-slate-950/70 border border-indigo-900/50 rounded-xl p-3.5">' +
        '<div class="text-[11px] uppercase tracking-wider text-indigo-400 font-semibold mb-1">Key 3GPP Information Elements (IEs)</div>' +
        '<p class="text-indigo-200 font-mono text-xs leading-relaxed">' + stepData.ies + '</p>' +
      '</div>' +
      '<div class="bg-slate-950/70 border border-emerald-900/50 rounded-xl p-3.5">' +
        '<div class="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold mb-1">3GPP Behavior</div>' +
        '<p class="text-slate-300 leading-relaxed">' + stepData.explanation + '</p>' +
      '</div>' +
    '</div>' +
    '<div class="flex items-center gap-2 mt-5">' +
      '<button onclick="inspectStudyStep(' + Math.max(0, idx - 1) + ')" ' + (idx === 0 ? "disabled" : "") + ' class="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold rounded-lg transition">← Prev Step</button>' +
      '<button onclick="setMode(\'quiz\')" class="flex-1 py-2 px-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-lg transition">Test in Quiz Mode</button>' +
      '<button onclick="inspectStudyStep(' + Math.min(flow.steps.length - 1, idx + 1) + ')" ' + (idx === flow.steps.length - 1 ? "disabled" : "") + ' class="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold rounded-lg transition">Next Step →</button>' +
    '</div>';
}

function renderQuizStep() {
  answeredCurrent = false;
  const flow = callFlows[currentFlowKey];
  const stepData = flow.steps[currentIndex];

  document.getElementById("step-counter").textContent = stepData.step + " / " + flow.steps.length;
  document.getElementById("score-counter").textContent = score;

  const quizCard = document.getElementById("quiz-card");
  quizCard.innerHTML =
    '<div class="inline-block px-2.5 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono mb-3">' + stepData.phase + '</div>' +
    '<h2 class="text-lg font-semibold text-white mb-2">Step ' + stepData.step + ': ' + stepData.from + ' → ' + stepData.to + ' (' + stepData.protocol + ')</h2>' +
    '<p class="text-sm text-slate-300 leading-relaxed mb-6">' + stepData.context + '</p>' +
    '<div id="options-container" class="space-y-3"></div>' +
    '<div id="feedback-box" class="hidden mt-5 p-4 rounded-xl text-sm border">' +
      '<div id="feedback-title" class="font-bold mb-1"></div>' +
      '<div id="feedback-ies" class="text-xs font-mono text-indigo-300 bg-slate-950/60 px-2.5 py-1.5 rounded border border-indigo-900/40 my-2"></div>' +
      '<p id="feedback-text" class="text-slate-300 leading-relaxed"></p>' +
      '<button id="next-btn" onclick="nextStep()" class="mt-4 w-full py-2.5 px-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg transition">Continue to Next Step →</button>' +
    '</div>';

  const optionsContainer = document.getElementById("options-container");
  const shuffled = [...stepData.options].sort(() => Math.random() - 0.5);

  shuffled.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "w-full text-left p-3.5 rounded-xl border border-slate-700 bg-slate-800/70 hover:bg-slate-800 hover:border-cyan-500/60 text-sm font-medium text-slate-100 transition flex items-center justify-between";
    btn.innerHTML = '<span>' + opt + '</span><span class="text-xs text-slate-500 font-mono">Guess</span>';
    btn.onclick = () => handleGuess(opt, btn);
    optionsContainer.appendChild(btn);
  });
}

function handleGuess(selectedOption, clickedBtn) {
  if (answeredCurrent) return;
  answeredCurrent = true;

  const flow = callFlows[currentFlowKey];
  const stepData = flow.steps[currentIndex];
  const isCorrect = selectedOption === stepData.message;
  const buttons = document.querySelectorAll("#options-container button");

  buttons.forEach((btn) => {
    btn.disabled = true;
    const label = btn.querySelector("span").textContent;
    if (label === stepData.message) {
      btn.className = "w-full text-left p-3.5 rounded-xl border border-emerald-500 bg-emerald-950/60 text-sm font-bold text-emerald-200 flex items-center justify-between";
      btn.querySelector("span:last-child").textContent = "✓ Correct";
      btn.querySelector("span:last-child").className = "text-xs text-emerald-400 font-bold";
    } else if (btn === clickedBtn && !isCorrect) {
      btn.className = "w-full text-left p-3.5 rounded-xl border border-rose-500 bg-rose-950/60 text-sm font-medium text-rose-200 flex items-center justify-between";
      btn.querySelector("span:last-child").textContent = "✗ Incorrect";
      btn.querySelector("span:last-child").className = "text-xs text-rose-400 font-bold";
    } else {
      btn.classList.add("opacity-50");
    }
  });
  const feedbackBox = document.getElementById("feedback-box");
  const feedbackTitle = document.getElementById("feedback-title");
  const feedbackIes = document.getElementById("feedback-ies");
  const feedbackText = document.getElementById("feedback-text");

  feedbackBox.classList.remove("hidden");

  if (isCorrect) {
    score += 10;
    document.getElementById("score-counter").textContent = score;
    feedbackBox.classList.add("border-emerald-500/40", "bg-emerald-950/30");
    feedbackTitle.textContent = "Spot on!";
    feedbackTitle.className = "font-bold mb-1 text-emerald-400";
  } else {
    feedbackBox.classList.add("border-rose-500/40", "bg-rose-950/30");
    feedbackTitle.textContent = "Expected: " + stepData.message;
    feedbackTitle.className = "font-bold mb-1 text-rose-400";
  }

  feedbackIes.textContent = "Key IEs: " + stepData.ies;
  feedbackText.textContent = stepData.explanation;

  const ladder = document.getElementById("ladder-container");
  ladder.appendChild(createLadderElement(stepData, false));
  ladder.scrollTop = ladder.scrollHeight;

  const nextBtn = document.getElementById("next-btn");
  nextBtn.textContent = currentIndex === flow.steps.length - 1 ? "Finish & View Summary" : "Continue to Next Step →";
}

function createLadderElement(stepData, clickable) {
  const flow = callFlows[currentFlowKey];
  const fromIdx = flow.nodes.indexOf(stepData.from);
  const toIdx = flow.nodes.indexOf(stepData.to);
  const leftIdx = Math.min(fromIdx, toIdx);
  const rightIdx = Math.max(fromIdx, toIdx);
  const isRightward = toIdx > fromIdx;

  const colWidth = 100 / flow.nodes.length;
  const startPercent = leftIdx * colWidth + colWidth / 2;
  const widthPercent = (rightIdx - leftIdx) * colWidth;

  const row = document.createElement("div");
  row.className = "animate-fade-in bg-slate-950/70 border border-slate-800/80 rounded-lg p-2.5" + (clickable ? " cursor-pointer hover:border-cyan-500/60 transition" : "");

  const header = document.createElement("div");
  header.className = "flex items-center justify-between text-[11px] text-slate-400 mb-1 gap-2";

  const protoSpan = document.createElement("span");
  protoSpan.className = "font-mono text-cyan-400 font-bold shrink-0";
  protoSpan.textContent = "#" + stepData.step + " [" + stepData.protocol + "]";

  const msgSpan = document.createElement("span");
  msgSpan.className = "font-semibold text-slate-200 truncate";
  msgSpan.textContent = stepData.message;

  header.append(protoSpan, msgSpan);

  const track = document.createElement("div");
  track.className = "relative h-4 flex items-center";

  const line = document.createElement("div");
  line.style.left = startPercent + "%";
  line.style.width = widthPercent + "%";
  line.className = "absolute h-0.5 bg-cyan-400 flex items-center";

  const arrow = document.createElement("span");
  arrow.className = "absolute " + (isRightward ? "right-0" : "left-0") + " text-cyan-400 text-xs font-bold leading-none";
  arrow.textContent = isRightward ? "▶" : "◀";

  line.appendChild(arrow);
  track.appendChild(line);
  row.append(header, track);

  return row;
}

function nextStep() {
  const flow = callFlows[currentFlowKey];
  if (currentIndex < flow.steps.length - 1) {
    currentIndex++;
    renderQuizStep();
  } else {
    showCompletionScreen();
  }
}

function showCompletionScreen() {
  markFlowCompleted(currentFlowKey);
  populateFlowSelector();

  const flow = callFlows[currentFlowKey];
  const quizCard = document.getElementById("quiz-card");
  const maxScore = flow.steps.length * 10;
  const flowKeys = Object.keys(callFlows);
  const nextFlowKey = flowKeys[(flowKeys.indexOf(currentFlowKey) + 1) % flowKeys.length];

  quizCard.replaceChildren();

  const wrapper = document.createElement("div");
  wrapper.className = "text-center py-6 animate-fade-in";

  const icon = document.createElement("div");
  icon.className = "inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 text-2xl font-bold mb-4";
  icon.textContent = "✓";

  const heading = document.createElement("h2");
  heading.className = "text-2xl font-bold text-white";
  heading.textContent = flow.title + " Complete!";

  const stateLine = document.createElement("p");
  stateLine.className = "text-slate-400 text-sm mt-2";
  stateLine.textContent = "Resulting State: ";
  const stateCode = document.createElement("span");
  stateCode.className = "text-cyan-400 font-mono";
  stateCode.textContent = flow.completionState;
  stateLine.appendChild(stateCode);

  const scoreBox = document.createElement("div");
  scoreBox.className = "my-6 p-4 rounded-xl bg-slate-950 border border-slate-800";
  const scoreLabel = document.createElement("div");
  scoreLabel.className = "text-xs uppercase text-slate-400";
  scoreLabel.textContent = "Procedure Score";
  const scoreValue = document.createElement("div");
  scoreValue.className = "text-3xl font-extrabold text-emerald-400 mt-1";
  scoreValue.textContent = score + " / " + maxScore;
  scoreBox.append(scoreLabel, scoreValue);

  const btnGroup = document.createElement("div");
  btnGroup.className = "space-y-2.5";

  const nextFlowBtn = document.createElement("button");
  nextFlowBtn.className = "w-full py-3 px-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition";
  nextFlowBtn.textContent = "Next: " + callFlows[nextFlowKey].title + " →";
  nextFlowBtn.onclick = () => selectNextFlow(nextFlowKey);

  const studyBtn = document.createElement("button");
  studyBtn.className = "w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl transition text-sm";
  studyBtn.textContent = "Inspect All Steps & IEs in Study Mode";
  studyBtn.onclick = () => setMode("study");

  btnGroup.append(nextFlowBtn, studyBtn);
  wrapper.append(icon, heading, stateLine, scoreBox, btnGroup);
  quizCard.appendChild(wrapper);
}

function selectNextFlow(flowKey) {
  currentCategory = "all";
  document.getElementById("category-filter").value = "all";
  populateFlowSelector();
  document.getElementById("flow-selector").value = flowKey;
  changeFlow(flowKey);
}

function resetCurrentFlow() {
  changeFlow(currentFlowKey);
}

// Initialize App
updateMasteryBadge();
populateFlowSelector();
renderNodeHeaders();
renderQuizStep();


