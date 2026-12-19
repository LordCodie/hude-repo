import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  PageOrientation,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType,
} from "docx";

type ContributionSheetLog = {
  sessionDate: Date;
  timeIn: string;
  timeOut: string;
  durationMinutes: number;
  summary: string;
  proof: string | null;
  student: { name: string | null };
  problem: { title: string } | null;
};

type ContributionSheetInput = {
  month: string;
  tutor: {
    name: string | null;
    role: "PEER_TUTOR" | "LEAD_TUTOR" | "ADMIN";
  };
  logs: ContributionSheetLog[];
};

const borders = {
  top: { style: BorderStyle.SINGLE, size: 4, color: "94A3B8" },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: "94A3B8" },
  left: { style: BorderStyle.SINGLE, size: 4, color: "94A3B8" },
  right: { style: BorderStyle.SINGLE, size: 4, color: "94A3B8" },
};

export async function createContributionSheet({
  month,
  tutor,
  logs,
}: ContributionSheetInput) {
  const totalMinutes = logs.reduce(
    (total, log) => total + log.durationMinutes,
    0,
  );
  const monthLabel = new Intl.DateTimeFormat("en-ZA", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00.000Z`));
  const detailsTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    columnWidths: [1500, 6200, 1500, 6200],
    rows: [
      detailRow("Name", tutor.name ?? "", "Surname", ""),
      detailRow("ID number", "", "Job role", roleLabel(tutor.role)),
      detailRow("Month and year", monthLabel, "Supervisor name", ""),
    ],
  });
  const hoursTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    columnWidths: [1200, 1050, 1050, 900, 5900, 2600, 2600],
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          headerCell("Date", 1200),
          headerCell("Time in", 1050),
          headerCell("Time out", 1050),
          headerCell("Hours", 900),
          headerCell("What I did (evidence)", 5900),
          headerCell("Participant signature", 2600),
          headerCell("Supervisor signature", 2600),
        ],
      }),
      ...logs.map((log) =>
        new TableRow({
          cantSplit: true,
          children: [
            bodyCell(formatSessionDate(log.sessionDate), 1200),
            bodyCell(log.timeIn, 1050),
            bodyCell(log.timeOut, 1050),
            bodyCell(formatHours(log.durationMinutes), 900),
            bodyCell(evidenceText(log), 5900),
            bodyCell("", 2600),
            bodyCell("", 2600),
          ],
        }),
      ),
      new TableRow({
        children: [
          new TableCell({
            columnSpan: 3,
            width: { size: 3300, type: WidthType.DXA },
            children: [new Paragraph({ children: [new TextRun({ text: "Total hours", bold: true })] })],
            borders,
          }),
          new TableCell({
            width: { size: 900, type: WidthType.DXA },
            children: [
              new Paragraph({
                children: [new TextRun({ text: formatHours(totalMinutes), bold: true })],
              }),
            ],
            borders,
          }),
          new TableCell({
            columnSpan: 3,
            width: { size: 11100, type: WidthType.DXA },
            children: [new Paragraph("")],
            borders,
          }),
        ],
      }),
    ],
  });
  const signoffTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    columnWidths: [2500, 6500, 6500],
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          headerCell("", 2500),
          headerCell("Participant", 6500),
          headerCell("Supervisor", 6500),
        ],
      }),
      ...["Full name", "Signature (full signature, not initials)", "Date"].map(
        (label) =>
          new TableRow({
            children: [
              bodyCell(label, 2500),
              bodyCell("", 6500),
              bodyCell("", 6500),
            ],
          }),
      ),
    ],
  });

  const document = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { orientation: PageOrientation.LANDSCAPE },
            margin: { top: 600, bottom: 600, left: 700, right: 700 },
          },
        },
        children: [
          new Paragraph({
            text: "WeThinkCode_ · ROUND 5",
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            text: "Monthly Evidence Sheet – Participant Hours",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            children: [new TextRun({ text: "Before you start", bold: true })],
            spacing: { before: 180, after: 60 },
          }),
          new Paragraph(
            "Use one sheet for each participant and month. Submit the updated, signed sheet every week as directed by your supervisor.",
          ),
          new Paragraph(
            "Record tutoring only Monday to Friday, 08:00–17:00 South African time. Hours must match Kwantu Go and your official timekeeping records.",
          ),
          new Paragraph(
            "Hours are shown as decimal hours; for example, 0.50 represents 30 minutes.",
          ),
          new Paragraph(
            "Sign with your full, actual signature. Initials will not be accepted.",
          ),
          new Paragraph({
            text: "Send the completed sheet directly to your supervisor for IDC approval. For queries, contact WeThinkCode_; do not contact IDC directly.",
            spacing: { after: 160 },
          }),
          new Paragraph({
            text: "1. Participant details",
            heading: HeadingLevel.HEADING_2,
          }),
          detailsTable,
          new Paragraph({
            text: "2. Daily hours and evidence",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 180 },
          }),
          hoursTable,
          new Paragraph({
            text: "3. Declaration and sign-off",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 180 },
          }),
          new Paragraph(
            "By signing, we confirm the hours above are true and match Kwantu Go.",
          ),
          signoffTable,
          new Paragraph({
            text: "4. How to upload",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 180 },
          }),
          new Paragraph(
            "Scan or photograph the completed, signed sheet. Upload it to the shared Evidence folder, under your job-role folder, ID-number folder, and the folder for this month.",
          ),
          new Paragraph(
            "The downloaded Word document is editable. Add rows when needed and fill any missing participant details and signatures before submitting it.",
          ),
        ],
      },
    ],
  });

  return Packer.toBuffer(document);
}

function detailRow(
  firstLabel: string,
  firstValue: string,
  secondLabel: string,
  secondValue: string,
) {
  return new TableRow({
    children: [
      headerCell(firstLabel, 1500),
      bodyCell(firstValue, 6200),
      headerCell(secondLabel, 1500),
      bodyCell(secondValue, 6200),
    ],
  });
}

function headerCell(text: string, width: number) {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold: true })],
      }),
    ],
    margins: { top: 70, bottom: 70, left: 80, right: 80 },
    borders,
  });
}

function bodyCell(text: string, width: number) {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    children: text.split("\n").map((line) => new Paragraph(line)),
    margins: { top: 70, bottom: 70, left: 80, right: 80 },
    borders,
  });
}

function roleLabel(role: ContributionSheetInput["tutor"]["role"]) {
  if (role === "PEER_TUTOR") {
    return "Peer Tutor";
  }
  if (role === "LEAD_TUTOR") {
    return "Lead Tutor";
  }
  return "Administrator";
}

function formatSessionDate(value: Date) {
  return new Intl.DateTimeFormat("en-ZA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(value);
}

function formatHours(durationMinutes: number) {
  return (durationMinutes / 60).toFixed(2);
}

function evidenceText(log: ContributionSheetLog) {
  const details = [
    `Assisted student: ${log.student.name ?? "Name to be completed"}`,
    log.problem ? `Related problem: ${log.problem.title}` : undefined,
    log.summary,
    log.proof ? `Supporting proof: ${log.proof}` : undefined,
  ].filter((line): line is string => line !== undefined);
  return details.join("\n");
}
