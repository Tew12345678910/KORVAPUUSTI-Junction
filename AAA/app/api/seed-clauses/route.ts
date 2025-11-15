import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(
        { error: "Missing Supabase credentials in environment variables" },
        { status: 500 }
      );
    }

    // Create admin client
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Mock clauses data
    const clausesData = [
      {
        id: "145.A.30(e)",
        type: "IR",
        status: "Missing",
        confidence: "89%",
        linked_sections: "None",
        findings: 2,
        regulation_text:
          "The organisation shall ensure that certifying staff and support staff have an adequate understanding of the relevant aircraft or components to be maintained and the associated organisation procedures. In the case of certifying staff, the adequacy of understanding shall be such that the certifying staff can make a reasoned judgement as to the airworthiness or safe operating condition of the aircraft or component following maintenance.",
      },
      {
        id: "145.A.30(g)",
        type: "IR",
        status: "Compliant",
        confidence: "94%",
        linked_sections: "3.2.1, 3.2.4",
        findings: 0,
        regulation_text:
          "The organisation shall establish procedures to ensure that relevant maintenance data and records are accessible for use when required and are retained in a manner that ensures protection from damage, alteration and theft. Electronic records shall be backed up and provisions shall be made for recovery of corrupt data.",
      },
      {
        id: "145.A.42(a)",
        type: "AMC",
        status: "Partial",
        confidence: "76%",
        linked_sections: "4.1.2",
        findings: 1,
        regulation_text:
          "The organisation shall have a system to plan the availability of all staff, tools, equipment, material, data and facilities in order to ensure that work is carried out in accordance with approved procedures.",
      },
      {
        id: "145.A.45(d)",
        type: "IR",
        status: "Compliant",
        confidence: "91%",
        linked_sections: "5.3.1, 5.3.2",
        findings: 0,
        regulation_text:
          "The organisation shall ensure that any aircraft component is released to service using an authorised release certificate after maintenance has been carried out.",
      },
      {
        id: "145.A.47(a)",
        type: "IR",
        status: "Missing",
        confidence: "87%",
        linked_sections: "None",
        findings: 3,
        regulation_text:
          "The organisation shall establish and control the competence of personnel involved in any maintenance, management and/or quality audits.",
      },
      {
        id: "145.A.50(a)",
        type: "AMC",
        status: "Compliant",
        confidence: "92%",
        linked_sections: "2.1.3, 2.1.5",
        findings: 0,
        regulation_text:
          "The organisation shall establish a quality system and designate a quality manager to monitor compliance with, and adequacy of, procedures required to ensure safe maintenance practices and airworthy aircraft.",
      },
      {
        id: "145.A.55(b)",
        type: "IR",
        status: "Partial",
        confidence: "78%",
        linked_sections: "6.2.1",
        findings: 1,
        regulation_text:
          "The organisation shall establish procedures to ensure that all tools, equipment and test apparatus needed to carry out maintenance are available and that such tools, equipment and test apparatus are controlled and calibrated according to an officially recognised standard at a frequency to ensure serviceability and accuracy.",
      },
      {
        id: "145.A.60(c)",
        type: "AMC",
        status: "Missing",
        confidence: "85%",
        linked_sections: "None",
        findings: 2,
        regulation_text:
          "The organisation shall ensure that aircraft components are maintained in accordance with the maintenance data applicable to that component.",
      },
      {
        id: "145.A.65(a)",
        type: "IR",
        status: "Compliant",
        confidence: "95%",
        linked_sections: "7.1.1, 7.1.2",
        findings: 0,
        regulation_text:
          "The organisation shall have access to the maintenance data necessary for the performance of the maintenance, and specify the maintenance data to be used for the maintenance of aircraft and components.",
      },
      {
        id: "145.A.70(d)",
        type: "IR",
        status: "Partial",
        confidence: "82%",
        linked_sections: "8.3.4",
        findings: 1,
        regulation_text:
          "The organisation shall establish a production planning system to ensure that maintenance is carried out in accordance with the procedures and limitations of the exposition.",
      },
      {
        id: "145.A.75(e)",
        type: "AMC",
        status: "Compliant",
        confidence: "88%",
        linked_sections: "9.2.1",
        findings: 0,
        regulation_text:
          "The organisation shall ensure that sufficient certifying staff and support staff are available to carry out the maintenance work approved for the organisation.",
      },
      {
        id: "145.A.80(a)",
        type: "IR",
        status: "Missing",
        confidence: "90%",
        linked_sections: "None",
        findings: 3,
        regulation_text:
          "The organisation shall establish a safety management system that includes clear lines of safety accountability, including direct accountability for safety on the part of senior management.",
      },
    ];

    // Insert clauses data (upsert to avoid conflicts)
    const { data, error } = await supabase
      .from("clauses")
      .upsert(clausesData, { onConflict: "id" })
      .select();

    if (error) {
      console.error("Seed error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${data.length} clauses`,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
