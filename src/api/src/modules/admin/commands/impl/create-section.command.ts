export class CreateSectionCommand {
  constructor(
    public readonly title: string,
    public readonly parent_section_id?: number,
    public readonly code?: string,
    public readonly active?: boolean,
  ) {}
}
