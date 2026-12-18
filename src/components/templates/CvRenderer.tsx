import React from "react";
import type { CvDocument } from "@/types/cv";
import {
  CreativeTemplate,
  MinimalistTemplate,
  ModernTemplate,
  StudentTemplate,
} from "./ModernGroup";
import {
  CorporateTemplate,
  ElegantTemplate,
  ExecutiveTemplate,
  ProfessionalTemplate,
} from "./ClassicGroup";
import {
  AcademicTemplate,
  AtsTemplate,
  EuropassTemplate,
  FirstJobTemplate,
} from "./SpecializedGroup";

export function CvRenderer({ cv }: { cv: CvDocument }) {
  switch (cv.templateId) {
    case "modern":
      return <ModernTemplate cv={cv} />;
    case "minimalist":
      return <MinimalistTemplate cv={cv} />;
    case "elegant":
      return <ElegantTemplate cv={cv} />;
    case "professional":
      return <ProfessionalTemplate cv={cv} />;
    case "corporate":
      return <CorporateTemplate cv={cv} />;
    case "creative":
      return <CreativeTemplate cv={cv} />;
    case "executive":
      return <ExecutiveTemplate cv={cv} />;
    case "student":
      return <StudentTemplate cv={cv} />;
    case "first-job":
      return <FirstJobTemplate cv={cv} />;
    case "academic":
      return <AcademicTemplate cv={cv} />;
    case "europass":
      return <EuropassTemplate cv={cv} />;
    case "ats":
      return <AtsTemplate cv={cv} />;
    default:
      return <ModernTemplate cv={cv} />;
  }
}
