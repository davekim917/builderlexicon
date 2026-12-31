import type { LexiconTerm } from '../types';

/** Ontology, Knowledge Graphs & Systems Loops. */
export const ONTOLOGY_KNOWLEDGE_GRAPHS_TERMS: readonly LexiconTerm[] = [
  {
    slug: "operational-ontology-objects-actions",
    term: "Operational ontology (objects, links, properties & actions)",
    aka: ["operational ontology", "enterprise ontology", "object-link-action model", "decision ontology"],
    domain: "ontology-knowledge-graphs",
    short: "Bind tables to typed business Objects, Links, and governed Actions so apps and agents share one model.",
    definition: "An operational ontology maps physical datasets and services onto canonical domain Objects (such as Order, Facility, or Shipment), their typed Properties, the semantic Links connecting them, and the validated Actions permitted to mutate state. Unlike a passive data catalog or BI glossary that only documents tables for reporting, an operational ontology serves as a live execution layer shared by applications, workflows, and AI agents. Every read resolves through consistent object identity and security policies, while every write executes a governed Action with preconditions and audit logging.",
    voiceLineage: {
      primaryVoice: "Palantir Ontology · Operational Semantics",
      voiceId: "meadows-ontology-systems",
      traditionNote: "An operational semantics architecture that closes the loop between analytical data models and live business decisions through typed objects, links, and governed actions.",
    },
    typicalValues: [
      "15–60 core Object types per business domain before splitting into federated sub-ontologies",
      "Every Object backed by a canonical primary key and row-level security policy",
      "100% of operational state mutations routed through typed Action definitions",
    ],
    implementationNotes: [
      "Model Objects around durable business nouns rather than raw source-system tables or microservice payloads.",
      "Bind each Object type to a canonical backing dataset with explicit primary keys, title keys, and refresh SLAs.",
      "Define explicit Link types with cardinality bounds (one-to-many, many-to-many via join table) rather than ad-hoc joins.",
      "Attach Action types directly to Object types with parameter validation, RBAC checks, and write-back webhooks.",
    ],
    antiPatterns: [
      "Mirroring every bronze warehouse table one-to-one as an Object type, recreating schema sprawl inside the ontology.",
      "Treating the ontology as read-only documentation while operational apps write directly to underlying databases.",
      "Encoding domain relationships as untyped JSON blobs instead of first-class indexed Link types.",
      "Skipping security policy inheritance so downstream apps bypass object-level permissions.",
    ],
    triggerPhrases: ["operational ontology", "objects links actions", "semantic twin architecture", "enterprise object model", "decision layer ontology", "bind tables to objects"],
    companionTerms: ["ontology-action-types-writeback", "canonical-uri-entity-resolution", "upper-vs-domain-ontology-alignment"],
    relatedTerms: ["semantic-layer", "canonical-domain-entity-model", "semantic-twin-ai-ready-schema", "data-product-port-interface", "knowledge-graph"],
    promptRule: "Define canonical Object types, typed Links with cardinality, and governed Action types backed by primary-keyed datasets instead of exposing raw tables directly.",
    promptAvoid: "mirroring raw warehouse tables 1:1 as objects or letting apps mutate state outside governed Actions.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Compare a passive table catalog against an operational ontology where Objects, Links, and governed Actions unify reads and write-backs.",
      modes: [
        {
          id: "passive-catalog",
          label: "Passive Table Catalog",
          rollup: "none",
          root: {
            label: "Warehouse Schema (Raw Tables)",
            value: "read-only docs",
            children: [
              { label: "erp_orders_v3", value: "table", badge: "no actions" },
              { label: "wms_shipments_raw", value: "table", badge: "ad-hoc join" },
              { label: "crm_accounts_sync", value: "table", badge: "no write-back" },
            ],
          },
          reconciliationNote: "Tables describe storage layout, not business nouns; every app re-implements join rules and writes around the catalog.",
        },
        {
          id: "operational-ontology",
          label: "Operational Ontology",
          rollup: "none",
          root: {
            label: "Domain Ontology: Fulfillment",
            value: "live read + write",
            children: [
              {
                label: "Object: Shipment",
                value: "pk: shipment_id",
                badge: "✓ canonical",
                children: [
                  { label: "Link: fulfills -> Order (M:1)", value: "indexed edge" },
                  { label: "Action: RerouteShipment", value: "RBAC + audit log" },
                ],
              },
              {
                label: "Object: Warehouse",
                value: "pk: facility_id",
                badge: "✓ canonical",
                children: [
                  { label: "Property: available_capacity", value: "freshness <= 5m" },
                  { label: "Action: ReallocateInventory", value: "dry-run + commit" },
                ],
              },
            ],
          },
          reconciliationNote: "Apps, dashboards, and agents share one typed Object/Link graph and mutate state exclusively through validated Action types.",
        },
      ],
    },
  },
  {
    slug: "taxonomy-folksonomy-formal-ontology",
    term: "Taxonomy vs. folksonomy vs. formal ontology",
    aka: ["semantic spectrum", "ontology spectrum", "taxonomy vs ontology", "folksonomy tagging", "ontology"],
    domain: "ontology-knowledge-graphs",
    short: "Match semantic rigor to the job: free tags, controlled taxonomies, or formal ontologies with axioms.",
    definition: "Knowledge organization spans a rigor spectrum from folksonomies (uncontrolled user-generated tags) through taxonomies (controlled parent-child hierarchies) to formal ontologies (typed classes, named cross-cutting relationships, cardinality constraints, and logical axioms). Choosing too little structure yields synonym chaos and broken rollups, while jumping straight to heavy OWL axiomatization stalls teams that only need a controlled vocabulary. Practitioners pick the lightest semantic tier that enforces the invariants their queries, governance, and reasoning actually require.",
    voiceLineage: {
      primaryVoice: "Tom Gruber · Formal Ontologies",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A foundational knowledge-representation distinction separating emergent social tagging, hierarchical classification, and formal specifications of shared conceptualizations.",
    },
    typicalValues: [
      "Folksonomy: zero governance overhead, high synonym drift (> 30% duplicate tags)",
      "Taxonomy (SKOS): 100–5,000 controlled concepts with broader/narrower trees",
      "Formal Ontology (OWL/SHACL): typed n-way relations, disjointness, and machine-checkable axioms",
    ],
    implementationNotes: [
      "Start with a controlled vocabulary or SKOS taxonomy when the primary job is faceted search, navigation, or reporting rollups.",
      "Upgrade to a formal ontology only when cross-cutting typed relations, logical constraints, or multi-hop inference drive real decisions.",
      "Harvest emergent folksonomy tags periodically to discover candidate concepts for promotion into the governed taxonomy.",
      "Document explicit graduation criteria so teams do not pay OWL authoring costs for simple category trees.",
    ],
    antiPatterns: [
      "Building a 400-class OWL ontology with complex description logic when a 30-term SKOS taxonomy would solve the search problem.",
      "Using unconstrained free-text tags for financial or regulatory reporting where synonym drift corrupts totals.",
      "Forcing a polyhierarchical domain (where items belong to multiple parents) into a rigid single-parent folder tree.",
      "Calling a flat spreadsheet of column definitions an ontology when it carries no typed links or constraints.",
    ],
    triggerPhrases: ["taxonomy vs ontology", "folksonomy vs taxonomy", "when to build an ontology", "semantic modeling rigor", "controlled hierarchy vs graph", "knowledge organization spectrum"],
    companionTerms: ["controlled-vocabularies-skos-disambiguation", "owl-rdf-triples-shacl-shapes", "upper-vs-domain-ontology-alignment"],
    relatedTerms: ["semantic-glossary-business-term", "semantic-layer", "conceptual-logical-physical", "operational-ontology-objects-actions"],
    promptRule: "Select the lightest semantic tier (folksonomy, SKOS taxonomy, or formal ontology) that enforces the required query, constraint, and inference invariants.",
    promptAvoid: "over-engineering heavy OWL axioms for simple categorization or relying on uncontrolled folksonomy tags for governed analytics.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weight governance cost, cross-cutting relation expressiveness, and machine reasoning to choose between folksonomy, taxonomy, and formal ontology.",
      axes: ["Low authoring cost", "Synonym consistency", "Cross-entity relations", "Machine inference"],
      options: [
        { id: "folksonomy", label: "Folksonomy (Free Tags)", scores: [95, 20, 15, 10], bestFor: "Early content discovery and crowdsourced labeling", avoidWhen: "Downstream reporting or compliance requires canonical terms" },
        { id: "taxonomy", label: "SKOS Taxonomy", scores: [75, 88, 45, 35], bestFor: "Faceted search, product catalogs, and governed rollups", avoidWhen: "Multi-hop entity relationships and logical rules drive queries" },
        { id: "ontology", label: "Formal Ontology (OWL + SHACL)", scores: [35, 94, 96, 95], bestFor: "Multi-domain knowledge graphs, automated validation, and reasoning", avoidWhen: "Team lacks domain modelers and only needs flat categories" },
      ],
      presets: [
        { id: "social-tagging", label: "Rapid content tagging & discovery", recommendedOptionId: "folksonomy", rationale: "Minimal authoring friction lets users label emerging topics before patterns stabilize." },
        { id: "catalog-facets", label: "Enterprise catalog & faceted search", recommendedOptionId: "taxonomy", rationale: "Controlled preferred labels and hierarchies deliver high consistency at moderate governance cost." },
        { id: "multi-hop-kg", label: "Regulated multi-hop knowledge graph", recommendedOptionId: "ontology", rationale: "Typed cross-entity links and SHACL/OWL constraints are required for automated integrity and inference." },
      ],
    },
  },
  {
    slug: "upper-vs-domain-ontology-alignment",
    term: "Ontology alignment",
    aka: ["upper ontology", "foundational ontology", "ontology matching"],
    domain: "ontology-knowledge-graphs",
    short: "Anchor domain ontologies to a thin upper model and versioned crosswalks so cross-team graphs compose cleanly.",
    definition: "An upper (foundational) ontology defines domain-independent primitives such as Agent, Event, Organization, Location, and Time Interval, whereas domain ontologies specialize those primitives for healthcare, finance, or logistics. Schema and ontology alignment establishes explicit equivalence, subsumption, and crosswalk mappings (`owl:equivalentClass`, `skos:exactMatch`, `rdfs:subClassOf`) between independently authored schemas. Without a thin upper backbone and versioned alignment maps, merging two departmental graphs silently conflates incompatible concepts that happen to share a label.",
    voiceLineage: {
      primaryVoice: "Tom Gruber · Shared Conceptualizations",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A modular ontology engineering principle that layers thin foundational abstractions beneath domain-specific vocabularies so independent teams interoperate without central bottlenecks.",
    },
    typicalValues: [
      "10–25 shared upper-level classes drawn from a foundational ontology such as BFO",
      "Alignment precision >= 95% verified by human domain stewards on crosswalk mappings",
      "Versioned alignment artifacts tested in CI whenever either source ontology evolves",
    ],
    implementationNotes: [
      "Keep the upper ontology minimal and stable; put volatile business nuances inside domain and application modules.",
      "Use `exactMatch` only for interchangeable concepts (it is transitive), `closeMatch` for near matches, `broadMatch` or `narrowMatch` for broader or narrower concepts, and `subClassOf` for class subsumption, so merges do not over-conflate terms.",
      "Store alignment crosswalks as first-class versioned triples with stewardship owners rather than buried in ETL SQL.",
      "Run automated consistency checks after every alignment update to catch unintended disjoint-class contradictions.",
    ],
    antiPatterns: [
      "Forcing every department into one monolithic enterprise schema that takes quarters to change.",
      "Auto-aligning classes purely by lexical string similarity (mapping medical 'Cell' to battery 'Cell').",
      "Using `owl:sameAs` or `owl:equivalentClass` for concepts that only partially overlap across systems.",
      "Embedding undocumented schema crosswalks inside ad-hoc pipeline scripts with no lineage.",
    ],
    triggerPhrases: ["upper ontology", "domain ontology alignment", "ontology schema matching", "cross-domain ontology", "foundational ontology", "merge two ontologies"],
    companionTerms: ["taxonomy-folksonomy-formal-ontology", "controlled-vocabularies-skos-disambiguation", "operational-ontology-objects-actions"],
    relatedTerms: ["canonical-domain-entity-model", "data-mesh-domain-ownership", "schema-evolution-compatibility", "owl-rdf-triples-shacl-shapes"],
    promptRule: "Layer domain ontologies under a thin, stable upper ontology and declare explicit, versioned equivalence or subsumption crosswalks rather than lexical auto-merges.",
    promptAvoid: "building a monolithic single schema or asserting owl:equivalentClass across partially overlapping terms.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Contrast unaligned departmental silos against a thin upper ontology with explicit domain specialization and crosswalks.",
      modes: [
        {
          id: "unaligned-silos",
          label: "Unaligned Silos",
          rollup: "none",
          root: {
            label: "Enterprise Query: 'Active Customer'",
            value: "3 conflicting defs",
            children: [
              { label: "CRM: Account", value: "signed contract", badge: "unmapped" },
              { label: "Billing: Subscriber", value: "paid invoice", badge: "unmapped" },
              { label: "Support: Org", value: "open ticket", badge: "collision" },
            ],
          },
          reconciliationNote: "No shared upper class or crosswalk: joining on string label 'Customer' silently mixes incompatible populations.",
        },
        {
          id: "layered-alignment",
          label: "Upper + Domain Alignment",
          rollup: "none",
          root: {
            label: "Upper: core:LegalEntity",
            value: "shared backbone",
            children: [
              {
                label: "Domain: sales:ContractedAccount",
                value: "subClassOf LegalEntity",
                badge: "✓ aligned",
                children: [
                  { label: "Mapping: skos:closeMatch billing:Payer", value: "reviewed v2.1" },
                ],
              },
              {
                label: "Domain: billing:BillingAccount",
                value: "subClassOf LegalEntity",
                badge: "✓ aligned",
                children: [
                  { label: "Link: billedUnder -> ContractedAccount", value: "explicit relation" },
                ],
              },
            ],
          },
          reconciliationNote: "Each domain retains its precise local semantics while inheriting upper-level identity and explicit, versioned crosswalks.",
        },
      ],
    },
  },
  {
    slug: "canonical-uri-entity-resolution",
    term: "Entity resolution in knowledge graphs",
    aka: ["canonical URI", "entity linkage", "URI minting", "entity disambiguation"],
    domain: "ontology-knowledge-graphs",
    short: "Mint opaque immutable canonical URIs and link records via blocking and survivorship rules, not name matching.",
    definition: "A knowledge graph only delivers cross-source insight when mentions of the same real-world entity resolve to one stable canonical URI (or persistent IRI) rather than fragmenting into duplicate nodes. Production entity resolution combines blocking keys to reduce candidate pair counts, deterministic and probabilistic matching with calibrated precision/recall thresholds, and explicit merge/split audit trails, with confirmed matches published as `owl:sameAs` or canonical redirect links. Canonical URIs should be opaque and immutable so renaming a company, product, or person never breaks incoming links across downstream graphs.",
    voiceLineage: {
      primaryVoice: "Tim Berners-Lee · Linked Data Identity",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A Linked Data identity principle insisting that persistent, dereferenceable URIs decouple what an entity is from mutable surface labels or source-table keys.",
    },
    typicalValues: [
      "Auto-merge precision >= 99.5% (false merges are 10× harder to unwind than missed merges)",
      "Clerical review band: match probability 0.70–0.92 routed to human stewardship queue",
      "Opaque URI pattern: `https://id.org/entity/<uuid-or-ulid>` with zero mutable labels in the path",
    ],
    implementationNotes: [
      "Mint opaque, immutable canonical URIs and store mutable names, tickers, and slugs strictly as properties.",
      "Use blocking keys (normalized domain, tax ID, phonetic + geo bucket) to limit comparisons. Measure candidate counts, block skew, and missed matches.",
      "Preserve source record IDs as provenance edges (`hasSourceRecord`) so false merges can be cleanly unmerged later.",
      "Enforce strict precision thresholds on auto-merge while queuing ambiguous scores for stewardship review.",
    ],
    antiPatterns: [
      "Auto-merging entities purely by case-insensitive display name, collapsing distinct people or subsidiaries into one node.",
      "Embedding mutable labels like `/company/acme-corp` in canonical URIs, breaking links after rebrands.",
      "Deleting source identifiers after a merge so false-positive entity collapses become irreversible.",
      "Running all-pairs fuzzy string matching across millions of nodes without blocking.",
    ],
    triggerPhrases: ["canonical uri", "entity resolution graph", "record linkage", "duplicate graph nodes", "uri minting strategy", "entity disambiguation"],
    companionTerms: ["provenance-prov-o-named-graphs", "operational-ontology-objects-actions", "controlled-vocabularies-skos-disambiguation"],
    relatedTerms: ["entity-resolution-mdm", "deterministic-vs-probabilistic-matching", "golden-record-survivorship-rules", "surrogate-vs-natural-key", "knowledge-graph"],
    promptRule: "Mint opaque immutable canonical URIs, resolve records using blocking plus calibrated deterministic/probabilistic thresholds, and retain reversible source-record links.",
    promptAvoid: "auto-merging entities by raw name only or embedding mutable labels inside canonical URIs.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Naive name-only matching falsely merges distinct firms and misses legal rebrands; canonical URI linkage with blocking preserves precision and reversibility.",
      leftTable: {
        name: "crm_orgs",
        columns: ["src_id", "name", "tax_id"],
        rows: [
          ["crm_1", "Apex Systems", "11-223344"],
          ["crm_2", "Apex Systems", "99-887766"],
          ["crm_3", "Northstar Labs", "44-556677"],
        ],
      },
      rightTable: {
        name: "erp_vendors",
        columns: ["erp_id", "legal_name", "tax_id"],
        rows: [
          ["erp_8", "Apex Systems LLC", "11-223344"],
          ["erp_9", "Northstar Bio Inc", "44-556677"],
        ],
      },
      modes: [
        {
          id: "name-only",
          label: "Naive Name Match",
          sqlSnippet: "SELECT LOWER(c.name) AS uri_key, c.src_id, e.erp_id\nFROM crm_orgs c LEFT JOIN erp_vendors e\n  ON LOWER(c.name) = LOWER(REPLACE(e.legal_name, ' LLC', ''));",
          outputColumns: ["uri_key", "src_id", "erp_id", "issue"],
          outputRows: [
            ["apex systems", "crm_1", "erp_8", "ok"],
            ["apex systems", "crm_2", "erp_8", "FALSE MERGE (diff tax_id)"],
            ["northstar labs", "crm_3", "NULL", "MISSED MATCH (rebrand)"],
          ],
          status: "error",
          metricReadout: { label: "Linkage errors", value: "2 of 3", delta: "false merge + miss" },
          highlightRows: [1, 2],
        },
        {
          id: "canonical-uri",
          label: "Canonical URI + Blocking",
          sqlSnippet: "-- org_source_links maps each source record to its minted URI\nSELECT l.canonical_uri, c.src_id, e.erp_id,\n  CASE WHEN e.erp_id IS NOT NULL THEN 'exact_tax_id' ELSE 'distinct entity' END AS match_rule\nFROM crm_orgs c JOIN org_source_links l ON l.src_id = c.src_id\nLEFT JOIN erp_vendors e ON c.tax_id = e.tax_id;",
          outputColumns: ["canonical_uri", "src_id", "erp_id", "match_rule"],
          outputRows: [
            ["urn:org:crm_1", "crm_1", "erp_8", "exact_tax_id"],
            ["urn:org:crm_2", "crm_2", "NULL", "distinct entity"],
            ["urn:org:crm_3", "crm_3", "erp_9", "exact_tax_id"],
          ],
          status: "ok",
          metricReadout: { label: "Linkage errors", value: "0 of 3", delta: "reversible source links" },
          highlightRows: [0, 2],
        },
      ],
    },
  },
  {
    slug: "owl-rdf-triples-shacl-shapes",
    term: "RDF, OWL, and SHACL",
    aka: ["RDF triples", "SHACL shapes", "OWL ontology", "semantic web stack"],
    domain: "ontology-knowledge-graphs",
    short: "Encode facts as RDF triples, express class logic in OWL, and enforce closed-world quality with SHACL shapes.",
    definition: "The W3C Semantic Web stack separates data representation, logical inference, and structural validation into three distinct layers: RDF encodes every fact as a globally addressable `(subject, predicate, object)` triple, OWL defines formal class hierarchies and inference axioms under open-world semantics, and SHACL (Shapes Constraint Language) validates concrete RDF graphs against closed-world cardinality, datatype, and range rules. Teams frequently confuse OWL axioms with database constraints and are surprised when missing required properties do not raise validation errors. Pairing RDF/OWL with SHACL validation shapes at ingestion gives both semantic interoperability and strict contract enforcement.",
    voiceLineage: {
      primaryVoice: "Tim Berners-Lee · Semantic Web Stack",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A standards-based semantic architecture that cleanly divides graph interchange (RDF), logical inference (OWL), and closed-world constraint checking (SHACL).",
    },
    typicalValues: [
      "1 SHACL NodeShape per core ontology class validated on every ingest batch",
      "Validation report severity split: `sh:Violation` (block write) vs `sh:Warning` (quarantine/log)",
      "Triples serialized in Turtle or JSON-LD for human diffs and N-Triples/Quads for bulk loads",
    ],
    implementationNotes: [
      "Use RDF/RDFS/OWL to define shared vocabulary, subclass inheritance, and domain/range semantics.",
      "Write SHACL NodeShapes and PropertyShapes for every write-time contract (minCount, maxCount, datatype, regex, allowed class).",
      "Run SHACL validation in CI and ingestion pipelines before committing new triples to the production store.",
      "Keep OWL profiles tractable (OWL 2 RL or EL) so reasoning completes predictably at graph scale.",
    ],
    antiPatterns: [
      "Using OWL `owl:minCardinality` expecting it to reject records with missing fields (open-world reasoning assumes the value exists somewhere unknown).",
      "Ingesting unvalidated RDF triples straight into production and discovering malformed datatypes at query time.",
      "Writing full OWL 2 DL axioms with undecidable or exponential reasoning complexity on operational graphs.",
      "Duplicating validation rules in application code instead of executing shared SHACL shapes.",
    ],
    triggerPhrases: ["rdf triples", "shacl validation", "owl vs shacl", "semantic web schema", "validate knowledge graph", "shacl shapes"],
    companionTerms: ["open-world-vs-closed-world-assumption", "lpg-vs-rdf-triple-stores", "provenance-prov-o-named-graphs"],
    relatedTerms: ["data-contract", "schema-registry-enforcement", "taxonomy-folksonomy-formal-ontology", "kg-extraction-hallucination-guards"],
    promptRule: "Use RDF for graph representation, tractable OWL profiles for inference, and SHACL shapes for mandatory closed-world validation at ingestion.",
    promptAvoid: "relying on OWL axioms for write-time constraint enforcement or ingesting triples without SHACL validation.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "SHACL NodeShapes enforce closed-world cardinality, datatype, and allowed-class constraints before RDF triples enter the graph.",
      baselineSchema: [
        { field: "rdf:type", type: "ex:Shipment", required: true, constraint: "sh:targetClass ex:Shipment" },
        { field: "ex:trackingId", type: "xsd:string", required: true, constraint: "sh:minCount 1, sh:maxCount 1" },
        { field: "ex:dispatchedAt", type: "xsd:dateTime", required: true, constraint: "ISO-8601 UTC literal" },
        { field: "ex:operatedBy", type: "IRI (ex:Carrier)", required: true, constraint: "sh:class ex:Carrier" },
      ],
      mutations: [
        {
          id: "add-optional-note",
          label: "Add ex:handlingNote string",
          diffSummary: "Appends an optional predicate ex:handlingNote 'Keep chilled' on an ex:Shipment node.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Open SHACL shape permits additive properties without breaking existing SPARQL queries.",
        },
        {
          id: "missing-tracking",
          label: "Omit ex:trackingId triple",
          diffSummary: "Ingests an ex:Shipment triple set with no ex:trackingId property.",
          severity: "breaking",
          failingChecks: ["sh:MinCountConstraintComponent on ex:trackingId (expected >= 1, got 0)"],
          downstreamImpact: "OWL alone would silently accept this under OWA; SHACL blocks the malformed node before commit.",
        },
        {
          id: "wrong-range-class",
          label: "Point ex:operatedBy to ex:Warehouse",
          diffSummary: "Links ex:operatedBy to an ex:Warehouse IRI instead of an ex:Carrier IRI.",
          severity: "breaking",
          failingChecks: ["sh:ClassConstraintComponent on ex:operatedBy (object lacks rdf:type ex:Carrier)"],
          downstreamImpact: "Prevents silent graph corruption and broken carrier SLA aggregations downstream.",
        },
      ],
    },
  },
  {
    slug: "open-world-vs-closed-world-assumption",
    term: "Open-world vs. closed-world assumption (OWA vs. CWA)",
    aka: ["open world assumption", "closed world assumption", "OWA vs CWA", "negation as failure"],
    domain: "ontology-knowledge-graphs",
    short: "Separate open-world reasoning (missing means unknown) from closed-world validation and authz (missing means false).",
    definition: "Under the Closed-World Assumption (CWA), facts that cannot be derived from data taken as complete are treated as false. SQL `NOT EXISTS` and SHACL `sh:minCount` checks work this way, treating a missing row or triple as absent (negation as failure). Under the Open-World Assumption (OWA) used by OWL and Linked Data, an absent statement may still be true, because another source on the web or in the enterprise might still assert it. Mixing the two semantics accidentally causes severe bugs: OWA lets incomplete records slip past cardinality rules, while CWA prematurely asserts non-existence when integrating partial external data.",
    voiceLineage: {
      primaryVoice: "Tom Gruber · Knowledge Representation",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A core epistemic boundary in knowledge representation separating open-world inference over incomplete knowledge from closed-world verification over authoritative snapshots.",
    },
    typicalValues: [
      "Write-time ingestion & RBAC checks: require fields with `sh:minCount 1` or `NOT NULL` and deny missing grants",
      "Cross-source research & federated linking: Open-World (absence != negative proof)",
      "Explicit negative assertions (`owl:NegativePropertyAssertion`, `status = NONE`) when absence must be proven",
    ],
    implementationNotes: [
      "Explicitly declare whether each pipeline boundary operates under OWA (integration/inference) or CWA (validation/authorization).",
      "Never use OWA reasoners for mandatory field validation or fail-closed security policies; enforce those under CWA.",
      "Model explicit negative facts (for example, `hasAllergyStatus: none_known_verified`) when downstream decisions depend on confirmed absence.",
      "Document unique-name assumptions explicitly, since OWL lets distinct URIs name the same entity; assert `owl:differentFrom` where they must differ.",
    ],
    antiPatterns: [
      "Assuming an empty query result in a partial knowledge graph proves a risk, sanction, or contraindication does not exist.",
      "Relying on OWL open-world cardinality axioms to reject incomplete API payloads.",
      "Failing open on authorization checks because a missing permission edge was treated as unknown instead of denied.",
      "Ignoring the non-unique-name assumption in OWL when counting distinct entities without explicit disjointness.",
    ],
    triggerPhrases: ["open world assumption", "closed world assumption", "owa vs cwa", "absence of evidence graph", "owl cardinality not failing", "negation as failure"],
    companionTerms: ["owl-rdf-triples-shacl-shapes", "provenance-prov-o-named-graphs", "canonical-uri-entity-resolution"],
    relatedTerms: ["abstention-unknown-calibration", "missingness-indicator-mnar", "null-propagation-three-valued", "kg-extraction-hallucination-guards"],
    promptRule: "Enforce Closed-World Assumption (CWA) for write-time validation and security, and Open-World Assumption (OWA) for incomplete multi-source reasoning with explicit negative assertions.",
    promptAvoid: "treating missing triples in an open graph as proof of non-existence or relying on OWA axioms to reject bad writes.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "The exact same missing triple yields opposite operational verdicts under Open-World reasoning versus Closed-World validation.",
      rowLabels: ["Missing required owner", "No sanction link found", "Two URIs, same email", "Unlisted role permission"],
      colLabels: ["Interpretation", "System Action", "Safety Verdict"],
      colorScale: "status",
      modes: [
        {
          id: "owa",
          label: "Open-World (OWA)",
          cells: [
            [{ value: 5, display: "Unknown", detail: "Owner may exist in another unmerged graph" }, { value: 3, display: "Accept write", detail: "No contradiction raised under OWL", state: "warn" }, { value: 2, display: "Contract leak", detail: "Malformed record enters store", state: "warn" }],
            [{ value: 8, display: "Unverified", detail: "Absence of link does not clear entity" }, { value: 9, display: "Flag review", detail: "Requires explicit clearance assertion", state: "active" }, { value: 9, display: "Safe abstention", detail: "Avoids false negative clearance" }],
            [{ value: 5, display: "May be same", detail: "No unique-name assumption by default" }, { value: 7, display: "Infer owl:sameAs", detail: "An `owl:hasKey` axiom on email merges identities" }, { value: 6, display: "Needs guard", detail: "Check precision before auto-merge", state: "warn" }],
            [{ value: 2, display: "Unknown", detail: "Permission not proven false" }, { value: 1, display: "Dangerous", detail: "Never use OWA for access control", state: "warn" }, { value: 1, display: "Fail-open risk", detail: "Must enforce CWA deny-by-default", state: "warn" }],
          ],
          summaryReadout: { label: "Best fit", value: "Incomplete multi-source discovery" },
        },
        {
          id: "cwa",
          label: "Closed-World (CWA)",
          cells: [
            [{ value: 9, display: "Missing", detail: "Authoritative payload lacks owner" }, { value: 9, display: "SHACL violation", detail: "Block ingest on `sh:minCount 1` failure", state: "active" }, { value: 9, display: "Contract intact", detail: "Zero orphan records written" }],
            [{ value: 3, display: "Treated false", detail: "Assumes entity is clean if absent" }, { value: 2, display: "Auto-approve", detail: "Dangerous if feed is incomplete", state: "warn" }, { value: 2, display: "False clearance", detail: "Needs explicit negative verification", state: "warn" }],
            [{ value: 8, display: "Distinct IDs", detail: "This store assumes unique names" }, { value: 8, display: "Count as 2", detail: "Requires explicit ER pipeline to merge" }, { value: 7, display: "Predictable", detail: "No silent merges during query" }],
            [{ value: 9, display: "Denied", detail: "Missing grant means no access" }, { value: 9, display: "403 Forbidden", detail: "Default-deny RBAC/ReBAC enforcement", state: "active" }, { value: 9, display: "Fail-closed", detail: "Required for production security" }],
          ],
          summaryReadout: { label: "Best fit", value: "Write validation & access control" },
        },
      ],
    },
  },
  {
    slug: "reification-hypergraphs-n-ary-relations",
    term: "N-ary relations",
    aka: ["RDF reification", "RDF-star", "hypergraph modeling", "n-ary relationships"],
    domain: "ontology-knowledge-graphs",
    short: "Promote multi-party or qualified facts into reified event nodes, RDF-star statements, or hyperedges.",
    definition: "Plain binary edges `(Subject -> Predicate -> Object)` break down whenever a fact involves three or more participants or carries qualifiers such as role, effective dates, confidence, or monetary share (for instance, Alice signed Contract X as Witness on behalf of Acme on May 1). Reification turns the relationship itself into a first-class entity node (an n-ary relation or event node), while RDF-star/LPG edge properties attach metadata directly to statements and hypergraphs connect arbitrary subsets of vertices in one hyperedge. Choosing the right representation prevents property collisions when the same pair of entities interacts multiple times in different contexts.",
    voiceLineage: {
      primaryVoice: "Tim Berners-Lee · Graph Representation",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A graph-modeling discipline addressing the structural limits of binary triples through explicit n-ary nodes, quoted statements, and hyperedge abstractions.",
    },
    typicalValues: [
      "Promote any edge with >= 3 participants or independent lifecycle to an intermediate Event/Participation node",
      "Use RDF-star / LPG edge properties only for lightweight statement metadata (confidence, source, weight)",
      "Zero multi-valued parallel arrays crammed onto a single binary edge",
    ],
    implementationNotes: [
      "Promote n-ary business events (Employment, Diagnosis, Transaction, BoardSeat) into first-class nodes linked to each participant by role.",
      "Use RDF-star quoted triples or LPG edge properties strictly for statement-level annotations like confidence score or source reference.",
      "Verify whether two entities can share multiple concurrent instances of the same relation (e.g., two roles at one company); if yes, reify.",
      "Benchmark query ergonomics and index support in your target graph engine before choosing RDF standard reification versus RDF-star or intermediate nodes.",
    ],
    antiPatterns: [
      "Overwriting a single `WORKS_AT` edge property whenever an employee changes roles, destroying prior role history.",
      "Cramming parallel arrays (`roles: ['VP', 'Advisor']`, `start_dates: [...]`) onto one binary edge where indices drift out of sync.",
      "Exploding every simple triple with 4-triple legacy RDF reification (`rdf:Statement`) when an intermediate domain node or RDF-star is cleaner.",
      "Splitting a 3-way relation into three pairwise binary edges that lose which trio actually co-occurred.",
    ],
    triggerPhrases: ["n-ary relationships graph", "rdf reification", "hypergraph vs property graph", "qualifiers on graph edges", "rdf-star annotations", "model multi-party relationship"],
    companionTerms: ["bitemporal-knowledge-graphs", "provenance-prov-o-named-graphs", "lpg-vs-rdf-triple-stores"],
    relatedTerms: ["graph-data-modeling", "bridge-table-many-to-many", "owl-rdf-triples-shacl-shapes", "polymorphic-association-trap"],
    promptRule: "Promote multi-party or multi-instance relationships into first-class n-ary event nodes and reserve edge properties or RDF-star for lightweight statement metadata.",
    promptAvoid: "flattening 3-way facts into disconnected binary pairs or packing parallel arrays onto a single edge.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Pairwise binary edges lose which product was supplied to which plant under which contract; an n-ary SupplyAgreement node preserves exact 3-way bindings.",
      leftTable: {
        name: "supply_events",
        columns: ["supplier", "part", "plant", "unit_cost"],
        rows: [
          ["SupA", "Valve-7", "Austin", 12],
          ["SupA", "Sensor-2", "Berlin", 45],
        ],
      },
      modes: [
        {
          id: "flat-binary",
          label: "Flat Binary Edges",
          sqlSnippet: "-- Pairwise binary edges (SupA->part, SupA->plant) cross-join on read:\nSELECT p.supplier, p.part, l.plant\nFROM supplier_parts p JOIN supplier_plants l ON p.supplier = l.supplier;",
          outputColumns: ["supplier", "part", "plant", "valid"],
          outputRows: [
            ["SupA", "Valve-7", "Austin", "true"],
            ["SupA", "Valve-7", "Berlin", "PHANTOM FACT"],
            ["SupA", "Sensor-2", "Austin", "PHANTOM FACT"],
            ["SupA", "Sensor-2", "Berlin", "true"],
          ],
          status: "error",
          metricReadout: { label: "Phantom combinations", value: "2 of 4", delta: "lossy decomposition" },
          highlightRows: [1, 2],
        },
        {
          id: "reified-nary",
          label: "Reified N-ary Node",
          sqlSnippet: "-- Intermediate SupplyContract node binds all 3 participants + cost:\nSELECT c.contract_id, c.supplier, c.part, c.plant, c.unit_cost\nFROM supply_contract_nodes c;",
          outputColumns: ["contract_id", "supplier", "part", "plant", "unit_cost"],
          outputRows: [
            ["ctr_101", "SupA", "Valve-7", "Austin", 12],
            ["ctr_102", "SupA", "Sensor-2", "Berlin", 45],
          ],
          status: "ok",
          metricReadout: { label: "Phantom combinations", value: "0 of 2", delta: "exact 3-way binding" },
          highlightRows: [0, 1],
        },
      ],
    },
  },
  {
    slug: "bitemporal-knowledge-graphs",
    term: "Temporal & bi-temporal knowledge graphs (valid vs. assertion time)",
    aka: ["bi-temporal graph", "temporal knowledge graph", "valid time vs assertion time", "as-of graph query"],
    domain: "ontology-knowledge-graphs",
    short: "Track both valid time (when truth held) and assertion time (when recorded) for reproducible as-of queries.",
    definition: "Real-world relationships change over time, and our knowledge of those changes arrives late or gets corrected retroactively. A bi-temporal knowledge graph stamps every time-varying fact or edge with two orthogonal intervals: valid time (`valid_from`, `valid_to`) recording when the fact was true in the world, and assertion or transaction time (`asserted_at`, `superseded_at`) recording when the graph believed it. Without bi-temporal intervals, overwriting an edge in place destroys audit history and makes it impossible to reproduce what an agent or risk model knew on an earlier decision date.",
    voiceLineage: {
      primaryVoice: "Palantir Ontology · Temporal State",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A temporal graph discipline separating real-world fact validity from system knowledge intervals so retroactive corrections never rewrite audit history.",
    },
    typicalValues: [
      "Half-open intervals `[valid_from, valid_to)` with `NULL` or `9999-12-31` for active facts",
      "Immutable append-only assertion log: corrections close `superseded_at` and insert a new assertion",
      "Every point-in-time query specifies both `as_of_valid` and `as_of_asserted` timestamps",
    ],
    implementationNotes: [
      "Store `valid_from`/`valid_to` and `asserted_at`/`superseded_at` on reified fact nodes or temporal edge records.",
      "Never execute destructive `UPDATE` or `DELETE` on historical facts; supersede prior assertions with a timestamp and reason.",
      "At each assertion time, enforce non-overlapping valid-time intervals for functional relations (e.g., one primary manager per employee at a time).",
      "Index temporal bounds so as-of subgraph queries prune superseded facts before multi-hop traversal.",
    ],
    antiPatterns: [
      "Overwriting edges in place with a single `updated_at` column, erasing both prior state and when the correction arrived.",
      "Conflating ingestion timestamp with business effective date when late-arriving filings backfill prior quarters.",
      "Leaving open-ended duplicate intervals so a single point-in-time query returns two conflicting current owners.",
      "Evaluating a historical agent decision against today's corrected graph instead of the graph as asserted on the decision date.",
    ],
    triggerPhrases: ["bi-temporal knowledge graph", "temporal knowledge graph", "valid time vs assertion time", "point in time graph query", "evolving graph edges", "retroactive graph correction"],
    companionTerms: ["reification-hypergraphs-n-ary-relations", "provenance-prov-o-named-graphs", "operational-ontology-objects-actions"],
    relatedTerms: ["bi-temporal-modeling", "scd-type-2", "effective-date-gap-overlap", "audit-reproducibility-snapshot"],
    promptRule: "Stamp time-varying graph facts with half-open valid-time and append-only assertion-time intervals, superseding corrections instead of overwriting edges in place.",
    promptAvoid: "overwriting historical graph edges in place or collapsing business valid time into a single updated_at column.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A retroactive March 10 correction backdated to Feb 1 breaks audit reproducibility unless valid time and assertion time are tracked separately.",
      leftTable: {
        name: "fact_assertions",
        columns: ["fact_id", "edge", "valid_from", "valid_to", "asserted_at", "superseded_at"],
        rows: [
          ["f1", "OrgA -> CEO: Alice", "2025-01-01", "9999-12-31", "2025-01-02", "2025-03-10"],
          ["f2", "OrgA -> CEO: Alice", "2025-01-01", "2025-02-01", "2025-03-10", "NULL"],
          ["f3", "OrgA -> CEO: Bob", "2025-02-01", "9999-12-31", "2025-03-10", "NULL"],
        ],
      },
      modes: [
        {
          id: "in-place-overwrite",
          label: "In-Place Overwrite",
          sqlSnippet: "-- Destructive update erases what the system believed on Feb 15:\nSELECT edge, updated_at FROM current_edges WHERE subject = 'OrgA';",
          outputColumns: ["query_question", "returned_ceo", "audit_status"],
          outputRows: [
            ["Who was CEO on Feb 15 (truth today)?", "Bob", "ok"],
            ["Who did we believe was CEO on Feb 15?", "Bob", "CORRUPTED HISTORY"],
          ],
          status: "error",
          metricReadout: { label: "Audit reproducibility", value: "Broken", delta: "prior belief erased" },
          highlightRows: [1],
        },
        {
          id: "bitemporal-asof",
          label: "Bi-Temporal As-Of Query",
          sqlSnippet: "-- Query with BOTH valid_at = '2025-02-15' AND asserted_at:\nSELECT edge FROM fact_assertions\nWHERE '2025-02-15' >= valid_from AND (valid_to IS NULL OR '2025-02-15' < valid_to)\n  AND asserted_at <= :as_of_knowledge AND (superseded_at IS NULL OR superseded_at > :as_of_knowledge);",
          outputColumns: ["query_question", "as_of_knowledge", "returned_ceo"],
          outputRows: [
            ["Who was CEO on Feb 15 (truth today)?", "2025-03-15", "Bob"],
            ["Who did we believe was CEO on Feb 15?", "2025-02-15", "Alice"],
          ],
          status: "ok",
          metricReadout: { label: "Audit reproducibility", value: "Exact", delta: "truth vs belief separated" },
          highlightRows: [0, 1],
        },
      ],
    },
  },
  {
    slug: "provenance-prov-o-named-graphs",
    term: "Knowledge graph provenance",
    aka: ["PROV-O provenance", "named graphs", "RDF quads", "claim-level attribution"],
    domain: "ontology-knowledge-graphs",
    short: "Attach source URI, extractor, and timestamp via PROV-O and Named Graphs so bad claims can be traced and retracted.",
    definition: "In multi-source knowledge graphs, knowing that a triple exists is useless if you cannot tell where it came from, which extractor or human asserted it, or how to retract it when a source is discredited. W3C PROV-O models provenance through three core concepts — `Entity` (the claim or dataset), `Activity` (the ETL job, LLM run, or steward edit), and `Agent` (the user, model, or system responsible) — while RDF Named Graphs (quads) group claims into addressable provenance containers. Claim-level attribution allows conflict resolution across contradictory feeds, verifiable citations in GraphRAG answers, and surgical retraction of poisoned batches.",
    voiceLineage: {
      primaryVoice: "Tim Berners-Lee · Web of Trust & Provenance",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A Web-of-Trust foundation insisting that every asserted graph claim carry verifiable provenance metadata so trust, conflict resolution, and retraction stay computable.",
    },
    typicalValues: [
      "100% of ingested triples stored in Named Graphs (quads) carrying source URI, extractor version, and run timestamp",
      "Surgical batch rollback time < 5 minutes by dropping or superseding one Named Graph IRI",
      "Mandatory source-span character offset or record PK on every LLM-extracted claim",
    ],
    implementationNotes: [
      "Store triples as RDF quads (`<graph, subject, predicate, object>`) or attach a `ProvenanceRecord` link to every reified claim.",
      "Capture `prov:wasDerivedFrom` (source document/table), `prov:wasGeneratedBy` (pipeline/model version), and `prov:wasAttributedTo` (steward/system).",
      "Rank source authority explicitly when two Named Graphs assert conflicting values for the same functional property.",
      "Support tombstoning or dropping an entire Named Graph when an upstream feed or extractor version is found defective.",
    ],
    antiPatterns: [
      "Flattening multi-source facts into one default graph with zero source tracking, making bad imports impossible to unwind.",
      "Attaching provenance only at the whole-node level when different properties on the same entity come from different feeds.",
      "Discarding extractor version and prompt hash, leaving teams unable to isolate which LLM run injected hallucinated edges.",
      "Presenting GraphRAG answers without linking back to the underlying Named Graph and source document span.",
    ],
    triggerPhrases: ["prov-o provenance", "named graphs rdf", "claim level attribution", "retract bad triples", "knowledge graph lineage", "source attribution graph"],
    companionTerms: ["bitemporal-knowledge-graphs", "kg-extraction-hallucination-guards", "canonical-uri-entity-resolution"],
    relatedTerms: ["citation-grounding-attribution", "column-level-lineage", "audit-log-immutable-action-ledger", "owl-rdf-triples-shacl-shapes"],
    promptRule: "Wrap every ingested or extracted claim in a Named Graph or PROV-O provenance record capturing source, activity, agent, and timestamp so facts are citable and surgically retractable.",
    promptAvoid: "flattening multi-source triples into an unattributed default graph or dropping extractor lineage.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Named Graphs and PROV-O metadata keep every claim traceable to its source and extractor so poisoned runs can be retracted without collateral damage.",
      nodes: [
        { id: "src", label: "Source Filing", layer: "1. Input", defaultLatencyMs: 20 },
        { id: "ext", label: "Extractor v2.4", layer: "2. Activity", defaultLatencyMs: 180 },
        { id: "ng", label: "Named Graph Quad", layer: "3. Provenance", defaultLatencyMs: 15 },
        { id: "shacl", label: "SHACL Gate", layer: "4. Validate", defaultLatencyMs: 25 },
        { id: "rag", label: "Cited Answer", layer: "5. Serve", defaultLatencyMs: 60 },
      ],
      edges: [
        { from: "src", to: "ext" },
        { from: "ext", to: "ng" },
        { from: "ng", to: "shacl" },
        { from: "shacl", to: "rag" },
      ],
      scenarios: [
        {
          id: "attributed",
          label: "PROV-O Attributed Flow",
          nodeStates: { src: "healthy", ext: "healthy", ng: "healthy", shacl: "healthy", rag: "healthy" },
          summaryMetric: { label: "Retraction blast radius", value: "1 graph IRI" },
          explanation: "Every claim carries prov:wasDerivedFrom and extractor version; answers cite exact source spans and bad runs drop cleanly.",
        },
        {
          id: "poisoned-extractor",
          label: "Defective Extractor Rollback",
          nodeStates: { src: "healthy", ext: "failed", ng: "replaying", shacl: "healthy", rag: "degraded" },
          summaryMetric: { label: "Rollback scope", value: "0.4% (isolated)" },
          explanation: "Extractor v2.4 bug is isolated by Named Graph IRI; only triples from that run are superseded and replayed while unaffected claims keep serving.",
        },
        {
          id: "unattributed-default",
          label: "No Named Graphs (Default Pool)",
          nodeStates: { src: "healthy", ext: "failed", ng: "skipped", shacl: "degraded", rag: "failed" },
          summaryMetric: { label: "Rollback scope", value: "100% rebuild" },
          explanation: "Without claim-level provenance, defective edges cannot be separated from verified facts, forcing a full graph rebuild.",
        },
      ],
    },
  },
  {
    slug: "controlled-vocabularies-skos-disambiguation",
    term: "Controlled vocabulary",
    aka: ["SKOS vocabulary", "synonym disambiguation", "thesaurus modeling"],
    domain: "ontology-knowledge-graphs",
    short: "Standardize concepts with SKOS preferred labels, synonyms, and scope notes so phrasing maps to one URI.",
    definition: "A controlled vocabulary assigns each domain concept one canonical URI, at most one `skos:prefLabel` per language tag, any number of `skos:altLabel` synonyms and `skos:hiddenLabel` misspellings, and explicit `skos:broader`, `skos:narrower`, and `skos:related` links. Using W3C SKOS decouples how humans phrase a concept from its stable semantic identity, resolving both synonymy (multiple words for one concept) and polysemy (one word meaning different concepts in different schemes). Feeding SKOS concept schemes into query expansion, entity linking, and LLM prompts eliminates silent term drift across teams.",
    voiceLineage: {
      primaryVoice: "Tom Gruber · Terminology Governance",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A pragmatic terminology standard bridging human language variation and machine-readable URIs without forcing full formal logic onto every concept.",
    },
    typicalValues: [
      "SKOS allows at most 1 `skos:prefLabel` per concept per language tag. Local rules can require one.",
      "3–10 `skos:altLabel` / `skos:hiddenLabel` aliases per high-traffic business concept",
      "Disjoint `skos:ConceptScheme` namespaces to disambiguate polysemous labels",
    ],
    implementationNotes: [
      "Mint one concept URI per distinct meaning and attach `skos:prefLabel`, `skos:altLabel`, and `skos:definition`.",
      "Run SKOS integrity checks and add local checks for shared preferred labels, orphan concepts, and cyclic `skos:broader` chains.",
      "Use `skos:scopeNote` to document inclusion and exclusion boundaries for ambiguous business terms.",
      "Compile SKOS synonym tables directly into search indices, entity linkers, and semantic-layer glossaries.",
    ],
    antiPatterns: [
      "Assigning the same `skos:prefLabel` to two different concepts within one ConceptScheme.",
      "Conflating `skos:broader` (conceptual generalization) with `partOf` (physical meronymy) or `rdf:type` (class instantiation).",
      "Maintaining separate hand-edited synonym lists in BI tools, search configs, and LLM prompts that drift apart.",
      "Deleting deprecated concepts instead of marking them `owl:deprecated true` with `dcterms:isReplacedBy`.",
    ],
    triggerPhrases: ["skos controlled vocabulary", "synonym disambiguation", "preferred label alt label", "business thesaurus", "polysemy disambiguation", "canonical terminology"],
    companionTerms: ["taxonomy-folksonomy-formal-ontology", "upper-vs-domain-ontology-alignment", "canonical-uri-entity-resolution"],
    relatedTerms: ["semantic-glossary-business-term", "metric-registry", "owl-rdf-triples-shacl-shapes", "hybrid-vector-graph-subgraph-grounding"],
    promptRule: "Model terms in a SKOS ConceptScheme with altLabel synonyms and scope notes. Use local rules to require unique prefLabels per language and cycle-free broader/narrower links.",
    promptAvoid: "duplicating preferred labels inside one scheme or maintaining disconnected synonym lists across search and BI tools.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Local validation rules require preferred labels, flag label collisions within a scheme and language, and reject hierarchy cycles.",
      baselineSchema: [
        { field: "skos:Concept URI", type: "IRI", required: true, constraint: "immutable opaque ID" },
        { field: "skos:prefLabel", type: "rdf:langString", required: true, constraint: "local rule: unique per scheme + lang" },
        { field: "skos:altLabel", type: "rdf:langString[]", required: false, constraint: "disjoint from prefLabel" },
        { field: "skos:broader", type: "IRI (skos:Concept)", required: false, constraint: "local rule: acyclic hierarchy" },
      ],
      mutations: [
        {
          id: "add-alt-synonym",
          label: "Add skos:altLabel 'ARR Churn'",
          diffSummary: "Maps colloquial alias 'ARR Churn' to canonical concept urn:skos:gross-revenue-churn.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Search and LLM entity linkers resolve both labels to one canonical metric URI.",
        },
        {
          id: "duplicate-pref-label",
          label: "Duplicate prefLabel 'Active Account'",
          diffSummary: "Assigns skos:prefLabel 'Active Account'@en to both urn:skos:billing-active and urn:skos:login-active.",
          severity: "breaking",
          failingChecks: ["Local uniqueness rule: duplicate skos:prefLabel 'Active Account'@en in scheme enterprise-metrics"],
          downstreamImpact: "Blocks ambiguous label collision that would misroute automated queries and reports.",
        },
        {
          id: "cyclic-broader",
          label: "Create broader cycle A -> B -> A",
          diffSummary: "Sets urn:skos:biologics skos:broader urn:skos:therapeutics while therapeutics points back to biologics.",
          severity: "breaking",
          failingChecks: ["Local cycle rule: skos:broaderTransitive contains self-cycle on urn:skos:biologics"],
          downstreamImpact: "Prevents infinite recursion in taxonomy rollups and faceted navigation expanders.",
        },
      ],
    },
  },
  {
    slug: "lpg-vs-rdf-triple-stores",
    term: "Labeled property graphs (LPG) vs. RDF triple stores",
    aka: ["property graph vs RDF", "LPG vs triple store", "Neo4j vs RDF", "graph database model"],
    domain: "ontology-knowledge-graphs",
    short: "Pick LPGs for fast multi-hop traversals with edge attributes, or RDF Triple Stores for URIs, SHACL, and reasoning.",
    definition: "Graph databases split primarily between Labeled Property Graphs (LPGs) and RDF Triple Stores. LPGs store nodes and directed edges with native key-value properties (queried via Cypher or ISO GQL), excelling at low-latency pathfinding, fraud rings, and operational traversal workloads where weights and timestamps sit directly on edges. RDF Triple Stores represent facts as triples or quads that name resources with global IRIs but give statements no automatic identifier (queried via SPARQL), excelling at cross-organization data federation, OWL inference, PROV-O provenance, and SHACL contract validation. Picking the wrong engine forces painful workarounds such as simulating edge properties via verbose reification in RDF or rebuilding schema reasoning from scratch in an LPG.",
    voiceLineage: {
      primaryVoice: "Tim Berners-Lee · Graph Data Models",
      voiceId: "meadows-ontology-systems",
      traditionNote: "An architectural comparison between operational property-graph engines and web-standards semantic triple stores grounded in workload access patterns.",
    },
    typicalValues: [
      "LPG p95 2–3 hop OLTP traversal latency: 5–40 ms with native index-free adjacency",
      "RDF Triple Store: native W3C standards (SPARQL 1.1/1.2, OWL, SHACL, Named Graphs, JSON-LD)",
      "Hybrid pattern: authoritative RDF/SHACL ontology synced to an LPG read replica for low-latency traversal",
    ],
    implementationNotes: [
      "Benchmark your real top-5 query patterns (multi-hop pathfinding vs federated semantic joins vs reasoning) before selecting a store.",
      "Choose an LPG (Cypher/GQL) when sub-50 ms operational traversals and native weighted edges dominate.",
      "Choose an RDF store (SPARQL/SHACL/OWL) when global URI identity, standards-based interoperability, Named Graph provenance, or formal inference dominate.",
      "Evaluate RDF-star / ISO GQL interoperability layers if you need both edge annotations and semantic standards.",
    ],
    antiPatterns: [
      "Adopting a graph database for simple 1–2 join relational lookups that Postgres handles faster with less operational overhead.",
      "Choosing an LPG for multi-organization Linked Data federation without a canonical URI discipline.",
      "Choosing an RDF store for high-throughput, real-time weighted shortest-path routing without testing latency under load.",
      "Treating LPG and RDF as mutually exclusive when an ontology-governed sync pipeline can serve both.",
    ],
    triggerPhrases: ["lpg vs rdf", "property graph vs triple store", "choose graph database", "neo4j vs sparql", "rdf triple store tradeoffs", "graph store architecture"],
    companionTerms: ["cypher-gql-sparql-index-free-adjacency", "owl-rdf-triples-shacl-shapes", "reification-hypergraphs-n-ary-relations"],
    relatedTerms: ["graph-data-modeling", "oltp-vs-olap", "provenance-prov-o-named-graphs", "graph-traversal-supernodes-hop-explosion", "graph-database"],
    promptRule: "Match the graph store model to the dominant workload: LPG for low-latency operational traversals with edge attributes, RDF/SHACL for global URI federation and semantic reasoning, or relational SQL when joins stay shallow.",
    promptAvoid: "deploying a graph store for shallow 1-hop relational queries or forcing W3C federated reasoning onto an ungoverned LPG.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weight traversal latency, edge attributes, semantic standards, and operational simplicity to select between LPG, RDF Triple Store, and Relational SQL.",
      axes: ["Multi-hop speed", "Native edge props", "W3C standards & inference", "Low ops overhead"],
      options: [
        { id: "lpg", label: "Native LPG (Cypher / GQL)", scores: [95, 94, 30, 60], bestFor: "Low-latency fraud rings, recommendations, and weighted pathfinding", avoidWhen: "Global URI federation, OWL reasoning, and SHACL standards are mandatory" },
        { id: "rdf", label: "RDF Triple Store (SPARQL / SHACL)", scores: [60, 48, 96, 50], bestFor: "Cross-enterprise knowledge graphs, provenance quads, and formal ontologies", avoidWhen: "Millisecond OLTP traversal over heavily weighted edges dominates" },
        { id: "relational", label: "Relational SQL (Postgres + CTE)", scores: [35, 70, 25, 95], bestFor: "Shallow 1–2 hop schemas where ACID tables already hold the data", avoidWhen: "Variable-depth 4+ hop traversals trigger expensive recursive joins" },
      ],
      presets: [
        { id: "realtime-fraud", label: "Real-time fraud ring traversal", recommendedOptionId: "lpg", rationale: "Sub-30 ms multi-hop traversal over weighted transaction edges favors native LPG." },
        { id: "federated-kg", label: "Federated regulatory knowledge graph", recommendedOptionId: "rdf", rationale: "Persistent URIs, SHACL validation, and Named Graph provenance make RDF the natural fit." },
        { id: "shallow-crm", label: "2-hop CRM account-to-order joins", recommendedOptionId: "relational", rationale: "Existing relational tables handle shallow joins with minimal operational complexity." },
      ],
    },
  },
  {
    slug: "graph-traversal-supernodes-hop-explosion",
    term: "Supernode problem",
    aka: ["hop explosion", "dense node fanout", "bounded graph traversal"],
    domain: "ontology-knowledge-graphs",
    short: "Prevent exponential graph blowups with hop caps, typed edge filters, and supernode degree ceilings.",
    definition: "In power-law graphs, a tiny fraction of supernodes (such as a viral celebrity account, a generic country node like `United States`, or a shared API gateway) accumulate orders of magnitude more incident edges than average vertices. An unconstrained multi-hop traversal that steps through a single supernode explodes combinatorially from dozens of paths to millions, exhausting memory and causing tail-latency spikes across the entire cluster. Production traversals stay predictable by enforcing explicit hop caps, directional edge-type allowlists, bidirectional BFS, and supernode degree ceilings or fan-out node splitting.",
    voiceLineage: {
      primaryVoice: "Palantir Ontology · Graph Query Scale",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A production graph-engineering discipline protecting query latency and memory budgets against power-law degree skew and unbounded multi-hop fanout.",
    },
    typicalValues: [
      "Interactive query hop cap: `1..3` hops max (never unbounded `*`)",
      "Supernode threshold: degree > 10,000 edges triggers skip, sampling, or bucketed fanout",
      "Strict per-query memory ceiling and timeout (e.g., 2–5 s) on user-facing graph endpoints",
    ],
    implementationNotes: [
      "Always specify explicit hop upper bounds (`*1..3`), edge directions, and relationship type allowlists in every traversal.",
      "Filter out hub/category supernodes (such as `Country`, `Status`, `Tag`) from traversal expansion or model them as node properties instead of edges.",
      "Use bidirectional search for shortest-path queries so search frontiers expand from the lower-degree endpoint first.",
      "Split unavoidable operational supernodes into time-bucketed or sharded intermediate nodes (e.g., `Account_2025_03`) to bound adjacency scans.",
    ],
    antiPatterns: [
      "Writing unbounded variable-length path queries (`MATCH (a)-[*]-(b)`) in production APIs.",
      "Modeling low-cardinality enum attributes like `status = ACTIVE` as shared graph nodes, turning every status into a massive supernode.",
      "Traversing undirected untyped edges before applying destination filters, generating millions of discarded intermediate paths.",
      "Running graph endpoints without a traversal expansion limit or query timeout guard.",
    ],
    triggerPhrases: ["supernode problem", "hop explosion", "graph query timeout", "unbounded graph traversal", "dense node fanout", "multi-hop graph blowup"],
    companionTerms: ["cypher-gql-sparql-index-free-adjacency", "shortest-path-reachability-impact-graph", "hybrid-vector-graph-subgraph-grounding"],
    relatedTerms: ["data-skew-hot-partition", "recursive-cte-cycle-guard", "graphql-dataloader-query-complexity", "load-shedding-admission-control"],
    promptRule: "Bound every production graph traversal with explicit hop caps, directional typed edge filters, supernode degree guards, and per-query timeouts.",
    promptAvoid: "running unbounded variable-length path queries or modeling low-cardinality enums as shared supernodes.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Filtering edge types and capping supernode expansion prunes a 100,000-edge candidate blast down to the exact 40 relevant evidence paths.",
      modes: [
        {
          id: "unconstrained",
          label: "Unconstrained 3-Hop",
          steps: [
            { label: "Candidate edges touched", count: 100000, pctOfStart: 100, dropoffNote: "Crosses Country:US supernode" },
            { label: "Survive post-query filter", count: 1200, pctOfStart: 1.2, dropoffNote: "98.8% wasted memory scan" },
            { label: "Returned within 2s SLA", count: 0, pctOfStart: 0, dropoffNote: "Query timed out (OOM guard)" },
          ],
          headlineMetric: { label: "Query outcome", value: "Timeout (0 rows)" },
        },
        {
          id: "bounded-pruned",
          label: "Typed + Supernode-Capped",
          steps: [
            { label: "Seed neighborhood edges", count: 1000, pctOfStart: 100, dropoffNote: "Direction + edge-type allowlist" },
            { label: "After supernode degree cap", count: 180, pctOfStart: 18, dropoffNote: "Skips hubs > 10k edges" },
            { label: "Verified 2-hop matches", count: 40, pctOfStart: 4, dropoffNote: "Completed in 18 ms" },
          ],
          headlineMetric: { label: "Query outcome", value: "40 matches (18 ms)" },
        },
      ],
    },
  },
  {
    slug: "cypher-gql-sparql-index-free-adjacency",
    term: "Index-free adjacency",
    aka: ["ISO GQL", "Cypher vs SPARQL", "graph query execution"],
    domain: "ontology-knowledge-graphs",
    short: "Index-free adjacency follows stored edge pointers; other engines use indexes. Check the plan for Cypher, GQL, or SPARQL.",
    definition: "Index-free adjacency means each node physically stores direct memory or disk pointers to its adjacent edges, so visiting all d adjacent edges takes O(d) pointer steps. A covering B-tree range scan can retrieve those edges in O(log N + d) time from N indexed edges. Cypher and ISO GQL express patterns over labeled property graphs and SPARQL over RDF graphs, while the engine chooses the storage layout and access paths. Knowing the physical execution plan prevents writing queries that silently fall back to global label scans or Cartesian products.",
    voiceLineage: {
      primaryVoice: "Palantir Ontology · Graph Query Execution",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A storage-and-query execution lens explaining why pointer-chasing locality, index layout, and query language semantics determine real multi-hop graph performance.",
    },
    typicalValues: [
      "Expand d edges: O(d) local pointer steps vs O(log N + d) for a covering B-tree range scan",
      "Some RDF stores use permutation indices such as SPO, POS, OSP, and GSPO for fast pattern binding",
      "Always verify `EXPLAIN` / `PROFILE` shows an anchored index seek on the starting node before expanding",
    ],
    implementationNotes: [
      "Anchor every Cypher/GQL or SPARQL query on a highly selective indexed property (canonical URI or ID) before expanding multi-hop patterns.",
      "Inspect query plans (`PROFILE`) to eliminate accidental Cartesian products from disconnected `MATCH` clauses.",
      "Keep working-set adjacency pointers hot in RAM; index-free adjacency degrades sharply when pointer chasing hits random cold disk I/O.",
      "Prefer ISO GQL / OpenCypher portable patterns when avoiding single-vendor lock-in across LPG engines.",
    ],
    antiPatterns: [
      "Writing disconnected `MATCH` patterns that force a hidden Cartesian product before applying a `WHERE` filter.",
      "Assuming index-free adjacency is faster for global analytical scans (OLAP column stores beat pointer chasing on full-table aggregations).",
      "Leaving starting-node properties unindexed so every traversal begins with a full-graph label scan.",
      "Running deep recursive SQL CTEs over millions of edges without cycle guards or adjacency indexes.",
    ],
    triggerPhrases: ["index free adjacency", "cypher vs sparql", "iso gql", "graph query optimization", "sparql triple index", "graph pointer chasing"],
    companionTerms: ["lpg-vs-rdf-triple-stores", "graph-traversal-supernodes-hop-explosion", "shortest-path-reachability-impact-graph"],
    relatedTerms: ["lsm-tree-vs-b-tree-storage", "covering-index-index-only-scan", "recursive-cte-cycle-guard", "columnar-vs-row-storage"],
    promptRule: "Anchor Cypher, GQL, or SPARQL queries on selective indexed start nodes, inspect execution plans for Cartesian products, and match pointer-chasing vs index-join engines to the access pattern.",
    promptAvoid: "starting multi-hop traversals with unindexed label scans or using pointer-chasing graphs for full-corpus OLAP aggregations.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare graph engines with index-free adjacency, RDF stores with permutation indices, and relational B-tree engines across hop depth, global scans, and federated joins.",
      axes: ["Deep local hops", "Full-graph OLAP scan", "Federated URI patterns", "Memory efficiency"],
      options: [
        { id: "ifa-lpg", label: "Property Graph with Index-Free Adjacency", scores: [96, 35, 30, 55], bestFor: "Deep 3–5 hop neighborhood traversals from selective seed nodes", avoidWhen: "Workloads are mostly full-graph columnar aggregations" },
        { id: "sparql-idx", label: "RDF Store with Permutation Indices", scores: [65, 50, 96, 50], bestFor: "Declarative semantic joins across Named Graphs and linked vocabularies", avoidWhen: "Ultra-low-latency weighted path traversal is the main bottleneck" },
        { id: "rel-btree", label: "Relational / Columnar Engine", scores: [35, 95, 35, 90], bestFor: "Whole-dataset aggregations, reporting rollups, and shallow 1–2 hop joins", avoidWhen: "Variable-depth multi-hop graph walks dominate" },
      ],
      presets: [
        { id: "deep-hop", label: "4-hop entity neighborhood walk", recommendedOptionId: "ifa-lpg", rationale: "Each expansion takes O(degree) pointer steps at the node being visited." },
        { id: "semantic-federation", label: "Cross-graph SPARQL ontology query", recommendedOptionId: "sparql-idx", rationale: "This store uses permutation indices to look up bound terms in Named Graphs." },
        { id: "global-rollup", label: "Full-corpus revenue & node rollups", recommendedOptionId: "rel-btree", rationale: "Sequential columnar scans outperform random pointer chasing by orders of magnitude." },
      ],
    },
  },
  {
    slug: "graph-partitioning-leiden-modularity",
    term: "Community detection",
    aka: ["Leiden algorithm", "Louvain community detection", "graph modularity", "hierarchical graph clustering"],
    domain: "ontology-knowledge-graphs",
    short: "Partition graphs into connected communities with seeded Leiden and tuned resolution instead of unrefined Louvain.",
    definition: "Community detection partitions a graph into densely interconnected clusters with sparser edges between groups, powering fraud-ring discovery, microservice boundary analysis, and hierarchical GraphRAG community summaries. Modularity measures the excess fraction of intra-community edges over a random null model, but classic Louvain optimization can silently produce badly connected or even disconnected communities. The Leiden algorithm adds a refinement phase that guarantees every discovered community is well-connected, converges faster, and exposes a resolution parameter to control hierarchy granularity and mitigate modularity's resolution limit.",
    voiceLineage: {
      primaryVoice: "Palantir Ontology · Graph Analytics",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A network-science clustering practice ensuring discovered graph communities are topologically connected, resolution-calibrated, and stable enough for operational summarization.",
    },
    typicalValues: [
      "Prefer Leiden over Louvain as the default community detector (guarantees connected communities)",
      "Multi-level hierarchy: 2–4 resolution levels (fine entity clusters -> coarse thematic communities)",
      "Fix random seed and measure Normalized Mutual Information (NMI) >= 0.85 across runs for stability",
    ],
    implementationNotes: [
      "Default to Leiden (with CPM or modularity objective) rather than Louvain so downstream summaries never describe disconnected clusters as one community.",
      "Normalize or cap edge weights and remove global hub nodes before clustering so one supernode does not swallow unrelated subgraphs.",
      "Sweep the resolution parameter and evaluate cluster size distribution, conductance, and human coherence rather than accepting default resolution = 1.0 blindly.",
      "Build hierarchical community trees when powering GraphRAG global queries so summaries roll up cleanly from fine clusters to macro themes.",
    ],
    antiPatterns: [
      "Running Louvain blindly and assuming every resulting community is internally connected.",
      "Ignoring modularity's resolution limit, which merges small distinct communities inside large graphs into mega-clusters.",
      "Leaving random seed unfixed in production batch jobs, causing community IDs and GraphRAG summaries to churn unpredictably every night.",
      "Clustering an unweighted projection that includes administrative supernodes, collapsing the whole graph into one giant blob.",
    ],
    triggerPhrases: ["leiden community detection", "louvain vs leiden", "graph modularity", "graph partitioning clusters", "hierarchical graph communities", "community detection graphrag"],
    companionTerms: ["graphrag-community-summaries-multihop", "graph-centrality-pagerank-betweenness", "graph-traversal-supernodes-hop-explosion"],
    relatedTerms: ["clustering-kmeans-behavioral", "cluster-stability-bootstrap-ari", "graph-data-modeling", "shortest-path-reachability-impact-graph"],
    promptRule: "Use seeded Leiden community detection with tuned resolution and supernode filtering to guarantee internally connected, stable hierarchical clusters.",
    promptAvoid: "running unseeded Louvain blindly or ignoring modularity's resolution limit when partitioning large graphs.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Both partitionings cover all 1,000 graph nodes, but Louvain merges two disconnected sub-clusters into one broken community while Leiden's refinement splits them cleanly.",
      modes: [
        {
          id: "louvain-disconnected",
          label: "Louvain (Unrefined)",
          root: {
            label: "Entity Graph (Total Nodes)",
            value: "1,000 nodes",
            children: [
              { label: "Cluster C1 (Payments + Unlinked HR)", value: "420 nodes", badge: "disconnected split" },
              { label: "Cluster C2 (Logistics)", value: "350 nodes", badge: "✓ connected" },
              { label: "Cluster C3 (Supply Risk)", value: "230 nodes", badge: "✓ connected" },
            ],
          },
          reconciliationNote: "Node counts sum to 1,000, but C1 contains two internally disconnected pockets whose combined GraphRAG summary hallucinates a link between Payments and HR.",
        },
        {
          id: "leiden-connected",
          label: "Leiden (Refined Connected)",
          root: {
            label: "Entity Graph (Total Nodes)",
            value: "1,000 nodes",
            children: [
              { label: "Cluster L1 (Payments Core)", value: "290 nodes", badge: "✓ connected" },
              { label: "Cluster L2 (HR & Payroll)", value: "130 nodes", badge: "✓ connected" },
              { label: "Cluster L3 (Logistics)", value: "350 nodes", badge: "✓ connected" },
              { label: "Cluster L4 (Supply Risk)", value: "230 nodes", badge: "✓ connected" },
            ],
          },
          reconciliationNote: "Leiden's refinement phase guarantees every partition is internally connected while preserving exact node conservation (290 + 130 + 350 + 230 = 1,000).",
        },
      ],
    },
  },
  {
    slug: "graph-centrality-pagerank-betweenness",
    term: "Centrality",
    aka: ["graph centrality", "PageRank centrality", "betweenness centrality", "eigenvector centrality"],
    domain: "ontology-knowledge-graphs",
    short: "Match centrality to risk: degree for volume, PageRank for authority, and betweenness for single-point bridges.",
    definition: "No single number captures node importance in a network because importance means different structural roles. Degree centrality counts direct connections, Eigenvector and PageRank centrality weight connections by the importance of neighboring nodes (with PageRank's damping factor handling directed sinks and dead ends), and Betweenness centrality counts how often a node sits on shortest paths between other pairs — exposing bottlenecks and single points of failure. Using degree alone misses low-degree bridge nodes that quietly connect two otherwise isolated clusters and can sever the entire network if compromised.",
    voiceLineage: {
      primaryVoice: "Palantir Ontology · Network Topology",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A network-analysis discipline distinguishing raw connectivity, recursive authority, and brokerage bottleneck power when prioritizing entities or operational risks.",
    },
    typicalValues: [
      "PageRank damping factor `d = 0.85`; converge until L1 residual `< 1e-6`",
      "Approximate Betweenness via Brandes pivot sampling (k = 200–1,000 sources) on graphs > 100k nodes",
      "Always inspect Degree vs Betweenness scatter to spot low-degree, high-betweenness bridges",
    ],
    implementationNotes: [
      "Use PageRank (directed, damped) rather than raw Eigenvector centrality on directed graphs with dangling sinks or disconnected components.",
      "Compute Betweenness centrality (or sampled Brandes approximation) to uncover critical chokepoints in supply chains, service meshes, and fraud rings.",
      "Normalize centrality scores when comparing across subgraphs of different sizes or time snapshots.",
      "Guard against link-farm gaming by weighting edges by verified transaction volume or trust provenance.",
    ],
    antiPatterns: [
      "Ranking critical infrastructure solely by raw Degree centrality, completely missing low-degree bridge bottlenecks.",
      "Running exact all-pairs Betweenness (O(V·E)) synchronously on a million-node graph inside a request path.",
      "Applying undirected Eigenvector centrality to a directed citation or dependency graph where sinks collapse scores to zero.",
      "Interpreting high centrality as causal proof of influence without validating directionality and edge semantics.",
    ],
    triggerPhrases: ["graph centrality metrics", "pagerank vs betweenness", "eigenvector centrality", "find bottleneck node graph", "bridge node network", "graph influence analysis"],
    companionTerms: ["shortest-path-reachability-impact-graph", "graph-partitioning-leiden-modularity", "system-resilience-buffering-coupling"],
    relatedTerms: ["impact-analysis-blast-radius", "graph-data-modeling", "graph-traversal-supernodes-hop-explosion", "causal-dag-structural"],
    promptRule: "Match centrality metrics to the structural role needed — PageRank for directed authority, Betweenness for bottleneck bridges, and Degree for local load — using sampled approximations at scale.",
    promptAvoid: "equating raw node degree with systemic criticality or running un-damped eigenvector centrality on directed graphs with sinks.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Comparing Degree, PageRank, and Betweenness exposes the low-degree Bridge Gateway that raw connection counts miss completely.",
      rowLabels: ["Hub A (Core API)", "Bridge B (Auth Relay)", "Leaf C (VIP Client)", "Cluster D (Worker)"],
      colLabels: ["Degree", "PageRank", "Betweenness"],
      colorScale: "sequential",
      modes: [
        {
          id: "degree-ranking",
          label: "Ranked by Degree Only",
          cells: [
            [{ value: 92, display: "48", detail: "Highest direct edge count", state: "active" }, { value: 88, display: "0.31", detail: "High recursive authority" }, { value: 40, display: "0.18", detail: "Redundant paths bypass Hub A" }],
            [{ value: 15, display: "4", detail: "Looks tiny by degree alone", state: "warn" }, { value: 38, display: "0.09", detail: "Moderate authority" }, { value: 96, display: "0.74", detail: "Sole bridge between two regions!", state: "warn" }],
            [{ value: 10, display: "2", detail: "Only connects to Hub A" }, { value: 45, display: "0.11", detail: "Boosted by Hub A endorsement" }, { value: 0, display: "0.00", detail: "Never lies on a shortest path" }],
            [{ value: 35, display: "12", detail: "Local cluster connectivity" }, { value: 25, display: "0.06", detail: "Low global endorsement" }, { value: 12, display: "0.04", detail: "Local routing only" }],
          ],
          summaryReadout: { label: "Missed SPOF risk", value: "Bridge B (degree 4, betweenness 0.74)" },
        },
        {
          id: "bridge-aware",
          label: "Multi-Centrality Triage",
          cells: [
            [{ value: 92, display: "48", detail: "High load — scale horizontally" }, { value: 88, display: "0.31", detail: "Primary authority node", state: "active" }, { value: 40, display: "0.18", detail: "Multi-path resilience" }],
            [{ value: 15, display: "4", detail: "Low degree hides bottleneck" }, { value: 38, display: "0.09", detail: "Moderate authority" }, { value: 96, display: "0.74", detail: "Flagged #1 SPOF: add redundant link", state: "active" }],
            [{ value: 10, display: "2", detail: "Leaf node" }, { value: 45, display: "0.11", detail: "Endorsed by Hub A" }, { value: 0, display: "0.00", detail: "Zero blast radius" }],
            [{ value: 35, display: "12", detail: "Local cluster peer" }, { value: 25, display: "0.06", detail: "Low authority" }, { value: 12, display: "0.04", detail: "Low brokerage risk" }],
          ],
          summaryReadout: { label: "Top structural risk", value: "Bridge B isolated & mitigated" },
        },
      ],
    },
  },
  {
    slug: "shortest-path-reachability-impact-graph",
    term: "Reachability and shortest paths",
    aka: ["dependency impact graph", "transitive reachability", "blast radius graph", "shortest path graph"],
    domain: "ontology-knowledge-graphs",
    short: "Compute directed reachability and weighted shortest paths over lineage or service graphs to quantify blast radius.",
    definition: "Reachability and shortest-path algorithms turn a passive topology map into an operational impact engine: directed BFS/DFS computes transitive upstream root causes and downstream blast radii, while Dijkstra or A* computes minimum-cost, minimum-latency, or minimum-risk paths over weighted edges. In enterprise ontologies, combining dependency reachability with edge criticality (hard dependency vs soft fallback) distinguishes a catastrophic cascading outage from a gracefully degraded leaf feature. Without explicit cycle detection and edge-direction discipline, impact analysis either loops forever or conflates upstream causes with downstream victims.",
    voiceLineage: {
      primaryVoice: "Palantir Ontology · Dependency Propagation",
      voiceId: "meadows-ontology-systems",
      traditionNote: "An operational topology method translating directed graph reachability and weighted path cost into precise blast-radius and root-cause diagnostics.",
    },
    typicalValues: [
      "Maintain explicit edge criticality (`HARD_DEPENDS_ON` vs `OPTIONAL_FALLBACK`) on dependency links",
      "Precompute transitive closure or hop-bounded materialized views for hot root-cause queries",
      "Verify DAG acyclicity on build/schema graphs; enforce visited-set cycle guards on service/supply graphs",
    ],
    implementationNotes: [
      "Keep edge direction uniform (`A DEPENDS_ON B` or `B FEEDS A`) across the entire graph so upstream and downstream traversals never invert.",
      "Use Dijkstra for minimum total nonnegative latency. Find the critical path by computing longest durations in topological order on a DAG.",
      "Classify edges into hard versus soft dependencies so blast-radius counts separate hard outages from degraded fallbacks.",
      "Always track a visited set (or path membership) so real-world service or supply-chain cycles never hang traversal.",
    ],
    antiPatterns: [
      "Mixing edge directions (`A -> B` means depends-on in one subsystem and feeds-into in another), inverting impact reports.",
      "Treating all transitive neighbors as equal outages without distinguishing hard dependencies from cached fallbacks.",
      "Computing blast radius only 1 hop out, missing 3rd-hop customer-facing systems that actually break.",
      "Assuming production dependency graphs are strictly acyclic and crashing when a circular microservice dependency appears.",
    ],
    triggerPhrases: ["dependency impact graph", "graph reachability", "blast radius traversal", "shortest path dependency", "transitive closure lineage", "upstream root cause graph"],
    companionTerms: ["graph-traversal-supernodes-hop-explosion", "graph-centrality-pagerank-betweenness", "system-resilience-buffering-coupling"],
    relatedTerms: ["impact-analysis-blast-radius", "root-cause-lineage-triage", "dependency-mapping-critical-path", "column-level-lineage", "pathfinding"],
    promptRule: "Enforce uniform edge direction, hard vs. soft dependency types, and cycle-safe transitive reachability to find candidate upstream causes and potential downstream blast radius.",
    promptAvoid: "stopping impact analysis at 1 hop or conflating soft fallback edges with hard outage dependencies.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Directed reachability over hard vs. soft dependency edges separates a localized leaf blip from a cascading multi-hop outage.",
      nodes: [
        { id: "idp", label: "Identity Provider", layer: "1. Core", defaultLatencyMs: 12 },
        { id: "ledger", label: "Order Ledger", layer: "2. Domain", defaultLatencyMs: 25 },
        { id: "recs", label: "Recs Cache", layer: "2. Domain", defaultLatencyMs: 18 },
        { id: "checkout", label: "Checkout API", layer: "3. Edge", defaultLatencyMs: 40 },
        { id: "portal", label: "Partner Portal", layer: "3. Edge", defaultLatencyMs: 55 },
      ],
      edges: [
        { from: "idp", to: "ledger" },
        { from: "idp", to: "portal" },
        { from: "ledger", to: "checkout" },
        { from: "recs", to: "checkout" },
      ],
      scenarios: [
        {
          id: "healthy",
          label: "Nominal Topology",
          nodeStates: { idp: "healthy", ledger: "healthy", recs: "healthy", checkout: "healthy", portal: "healthy" },
          summaryMetric: { label: "Transitive impact", value: "0 impacted" },
          explanation: "All core, domain, and edge nodes are healthy; the critical path to Checkout is 77 ms.",
        },
        {
          id: "soft-leaf-fault",
          label: "Soft Dependency Fault (Recs)",
          nodeStates: { idp: "healthy", ledger: "healthy", recs: "failed", checkout: "degraded", portal: "healthy" },
          summaryMetric: { label: "Hard outage scope", value: "1 of 5 nodes (fallback active)" },
          explanation: "Recs Cache fails, but Checkout has a soft-dependency fallback; reachability classifies Checkout as degraded rather than down.",
        },
        {
          id: "core-outage",
          label: "Core Hard-Dep Fault (IDP)",
          nodeStates: { idp: "failed", ledger: "failed", recs: "healthy", checkout: "failed", portal: "failed" },
          summaryMetric: { label: "Hard outage scope", value: "4 of 5 nodes (80%)" },
          explanation: "Transitive reachability from Identity Provider flags Order Ledger (1 hop), Partner Portal (1 hop), and Checkout API (2 hops) as hard-impacted.",
        },
      ],
    },
  },
  {
    slug: "graphrag-community-summaries-multihop",
    term: "GraphRAG (entity graph retrieval, community summaries & multi-hop QA)",
    aka: ["GraphRAG", "Microsoft GraphRAG", "knowledge graph RAG", "entity-relation retrieval", "entity graph retrieval", "community summaries", "multi-hop graph QA"],
    domain: "ontology-knowledge-graphs",
    short: "Use an entity graph for multi-hop questions, community summaries for corpus-wide synthesis, and hybrid RAG for lookups.",
    definition: "Flat vector RAG retrieves isolated top-k chunks, so it finds pieces but misses connections in multi-hop questions, and it cannot summarize themes across a whole corpus. GraphRAG uses LLMs to extract entities and relationships into a graph, partitions it hierarchically with Leiden community detection, and pre-summarizes each community. Local search then walks the neighborhood around the entities in a question, while global search map-reduces over community summaries. Construction is expensive, extraction errors propagate and refreshes are slow, so it is over-engineering where hybrid search already answers the real questions.",
    voiceLineage: {
      primaryVoice: "Tom Gruber · Neuro-Symbolic Retrieval",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A neuro-symbolic retrieval architecture combining structured entity graphs and hierarchical community summaries to overcome flat vector RAG's blind spots on multi-hop and corpus-wide queries.",
    },
    typicalValues: ["Indexing cost: many LLM calls per document, roughly 3–10× the LLM token spend of flat vector chunking", "Local search: 1–2 hop entity neighborhood plus linked source chunks", "Global search: map-reduce over Leiden level-1 or level-2 community summaries with explicit citations", "Baseline to beat: hybrid BM25 + dense retrieval with a reranker"],
    implementationNotes: ["Classify a sample of real questions into local lookup, multi-hop and global synthesis, then prototype on a slice of the corpus and compare with the hybrid baseline on labeled questions.", "Route queries: hybrid search for single facts, local graph search for multi-hop questions (an entity index plus vector hybrid can be enough when entity types are known), global search for corpus-wide themes.", "Constrain extraction to a domain ontology, normalize entities, and sample extracted relations for errors.", "Keep pointers from every entity, relation and community summary to source chunk IDs so answers stay citable.", "Plan incremental graph updates; full rebuilds on every change rarely scale."],
    antiPatterns: ["Building a graph for an FAQ bot whose questions are single-fact lookups, paying the index cost for no gain.", "Extracting open-ended, unnormalized entities, which produces duplicate nodes and fragmented communities.", "Answering from community summaries with no links back to source text.", "Running global map-reduce over hundreds of summaries on every interactive request without caching or routing.", "Ignoring rebuild cost when the corpus changes daily."],
    triggerPhrases: ["should we use graphrag", "when to use graphrag", "knowledge graph for rag", "multi-hop questions across documents", "questions about the whole corpus", "what are the main themes across all documents", "local vs global graphrag"],
    companionTerms: ["hybrid-vector-graph-subgraph-grounding", "kg-extraction-hallucination-guards", "graph-partitioning-leiden-modularity"],
    relatedTerms: ["rag-chunking-hybrid-search", "citation-grounding-attribution", "retrieval-eval-recall-mrr-before-gen", "incremental-index-upsert-tombstone"],
    promptRule: "Route lookups to hybrid RAG, multi-hop questions to local graph search and corpus-wide synthesis to community summaries. Adopt GraphRAG only where it beats hybrid RAG on labeled questions, and cite source chunks.",
    promptAvoid: "GraphRAG indexing for simple lookup corpora or uncited summary answers",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four retrieval designs scored on question types and cost. Flat hybrid RAG wins local lookups cheaply; GraphRAG earns its build cost only when global synthesis or multi-hop questions dominate.",
      axes: ["Local fact lookup", "Multi-hop entity questions", "Global corpus synthesis", "Build and refresh cost (higher = cheaper)"],
      options: [
        { id: "hybrid", label: "Flat hybrid RAG + reranker", scores: [90, 45, 25, 90], bestFor: "FAQ, docs and policy lookups", avoidWhen: "users ask what themes run across the whole corpus" },
        { id: "graphrag", label: "GraphRAG with community summaries", scores: [70, 80, 90, 25], bestFor: "sensemaking over large report collections", avoidWhen: "the corpus changes daily or questions are single facts" },
        { id: "entity-hybrid", label: "Entity index + vector hybrid", scores: [85, 78, 50, 60], bestFor: "multi-hop questions over known entity types", avoidWhen: "entity extraction quality is unmeasured" },
        { id: "sql", label: "Structured tables + Text-to-SQL", scores: [80, 85, 40, 70], bestFor: "entities and relations that already live in tables", avoidWhen: "knowledge exists only in prose" }
      ],
      presets: [
        { id: "faq", label: "Support FAQ bot", recommendedOptionId: "hybrid", rationale: "Questions are local lookups; graph construction adds cost with no recall gain." },
        { id: "research", label: "Themes across 5,000 interview transcripts", recommendedOptionId: "graphrag", rationale: "Global synthesis questions need summaries over entity communities, not top-k chunks." },
        { id: "supplier", label: "Which suppliers of our suppliers had recalls", recommendedOptionId: "entity-hybrid", rationale: "Multi-hop joins over known entity types; vector search alone finds pieces but not chains." }
      ]
    }
  },
  {
    slug: "hybrid-vector-graph-subgraph-grounding",
    term: "Hybrid vector + graph retrieval & subgraph grounding",
    aka: ["hybrid graph vector RAG", "subgraph grounding", "neuro-symbolic retrieval", "vector plus graph retrieval"],
    domain: "ontology-knowledge-graphs",
    short: "Seed retrieval with lexical + vector search, expand a bounded ACL-filtered subgraph, and fuse ranked evidence.",
    definition: "Vector similarity finds semantically related passages even when wording differs, while graph traversal recovers exact structural facts (ownership chains, permissions, prerequisites, dependencies) that share almost no embedding similarity with the prompt. Hybrid vector + graph retrieval combines both: dense/BM25 search locates seed chunks and linked entities, a bounded 1–2 hop graph query pulls connected typed triples and neighbor passages, and reciprocal rank fusion plus cross-encoder reranking assembles a compact grounded subgraph for the LLM context. Filtering the subgraph by user ACLs and serializing edges with provenance IDs prevents both context bloat and ungrounded extrapolation.",
    voiceLineage: {
      primaryVoice: "Tom Gruber · Grounded Knowledge Retrieval",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A hybrid retrieval design uniting distributional embedding recall with symbolic graph structure so generation stays anchored to verifiable entity-relation paths.",
    },
    typicalValues: [
      "Seed retrieval: top-10 hybrid BM25 + dense candidates -> extract top-5 linked canonical entities",
      "Subgraph expansion: 1–2 hops, <= 40–80 pruned triples serialized cleanly into context",
      "ACL enforcement: trim graph edges and text chunks BEFORE reranking and prompt assembly",
    ],
    implementationNotes: [
      "Link every vector chunk to the canonical entity URIs it mentions at index time so vector hits jump directly into the graph.",
      "Fuse vector chunk rankings and graph-expanded neighbor rankings via Reciprocal Rank Fusion (RRF) and a cross-encoder reranker.",
      "Serialize the final subgraph concisely (subject — predicate — object [source_id]) rather than dumping verbose raw JSON payloads.",
      "Enforce document-level and object-level ACLs on both the vector index and the graph traversal to prevent cross-tenant leakage.",
    ],
    antiPatterns: [
      "Dumping an unpruned 2-hop neighborhood of 800 triples into the LLM prompt, triggering context rot and lost-in-the-middle errors.",
      "Enforcing ACLs on vector chunks while forgetting to filter graph edges, leaking restricted relationships into answers.",
      "Skipping entity linking at index time and relying on fragile ad-hoc NER on every query.",
      "Using pure dense similarity for exact relational questions like 'who approves invoices over $50k for Region B'.",
    ],
    triggerPhrases: ["hybrid vector graph retrieval", "subgraph grounding", "vector plus knowledge graph", "fuse vector and graph rag", "graph context serialization", "entity linked chunks"],
    companionTerms: ["graphrag-community-summaries-multihop", "graph-traversal-supernodes-hop-explosion", "provenance-prov-o-named-graphs"],
    relatedTerms: ["reciprocal-rank-fusion-rrf", "cross-encoder-reranking", "rag-acl-document-level-authz", "context-window-budgeting"],
    promptRule: "Link indexed chunks to canonical entity URIs, expand a bounded ACL-filtered k-hop subgraph from top vector/lexical seeds, and fuse + rerank before compact triple serialization.",
    promptAvoid: "dumping unpruned multi-hop neighborhoods into the prompt or leaving graph edges unfiltered by document ACLs.",
    demoConfig: {
      archetype: "vector-retrieval-lab",
      caption: "Compare dense-only vector search against hybrid BM25 + dense + graph-grounded reranking when exact relational edges lack embedding overlap.",
      defaultAlpha: 0.5,
      defaultTopK: 3,
      queries: [
        {
          id: "approval-chain",
          queryText: "Who is the backup approver for EU cold-chain customs waivers?",
          candidates: [
            { id: "c1", snippet: "[Subgraph] WaiverPolicy:EU_ColdChain -> backupApprover -> Elena_Voss (Role: VP_Trade) [Doc#88]", bm25Score: 0.92, denseScore: 0.44, rerankScore: 0.98, relevant: true },
            { id: "c2", snippet: "[Vector] General overview of European cold-chain temperature guidelines and customs handling.", bm25Score: 0.48, denseScore: 0.91, rerankScore: 0.42, relevant: false },
            { id: "c3", snippet: "[Subgraph] Elena_Voss -> delegatedAuthority -> CustomsWaiver_Tier2 (active 2025) [Doc#91]", bm25Score: 0.78, denseScore: 0.52, rerankScore: 0.93, relevant: true },
            { id: "c4", snippet: "[Vector] Q2 logistics newsletter praising customs modernization across EU ports.", bm25Score: 0.31, denseScore: 0.85, rerankScore: 0.21, relevant: false },
          ],
        },
        {
          id: "drug-interaction",
          queryText: "Which active trials share the same excipient supplier as Batch 402?",
          candidates: [
            { id: "d1", snippet: "[Subgraph] Batch:402 -> usesExcipient -> Lot:EX9 -> suppliedBy -> BioChem_DE -> supplies -> Trial:ONC-7 [LIMS#14]", bm25Score: 0.88, denseScore: 0.41, rerankScore: 0.97, relevant: true },
            { id: "d2", snippet: "[Vector] Clinical trial protocol summary describing standard batch quality testing.", bm25Score: 0.42, denseScore: 0.89, rerankScore: 0.35, relevant: false },
            { id: "d3", snippet: "[Subgraph] Trial:ONC-7 -> status -> Active_Phase2 (enrolled 180) [CTMS#09]", bm25Score: 0.74, denseScore: 0.56, rerankScore: 0.89, relevant: true },
          ],
        },
      ],
    },
  },
  {
    slug: "kg-extraction-hallucination-guards",
    term: "Knowledge graph extraction",
    aka: ["KG extraction pipeline", "LLM triple extraction", "ontology-guided extraction", "triple hallucination guard"],
    domain: "ontology-knowledge-graphs",
    short: "Gate LLM triple extraction with an ontology allowlist, canonical URIs, quote and entailment checks, and SHACL shapes.",
    definition: "Populating a knowledge graph from unstructured documents with LLMs is fast, but unconstrained extraction silently pollutes the graph with invented predicates, duplicate entity aliases, inverted relationship directions, and hallucinated facts absent from the text. A reliable extraction pipeline enforces four gates before promoting any edge to production: schema-guided structured output restricted to an approved ontology allowlist, entity resolution to canonical URIs, verification that the quote matches the source and the passage entails the triple, and SHACL shape validation inside a staging Named Graph prior to promotion.",
    voiceLineage: {
      primaryVoice: "Tom Gruber · Knowledge Acquisition",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A disciplined knowledge-acquisition pipeline combining probabilistic language-model extraction with deterministic ontology schemas, provenance spans, and closed-world validation gates.",
    },
    typicalValues: [
      "Schema conformance: 100% of predicates drawn from a closed ontology allowlist",
      "Precision bar on golden extraction set: >= 95% edge precision before enabling auto-promotion",
      "Every extracted triple requires verbatim quote span + char offsets + model/prompt version in PROV-O",
    ],
    implementationNotes: [
      "Pass the exact allowed node classes, predicate definitions, and domain/range constraints via structured output JSON schema.",
      "Verify the exact quote against the source chunk. Separately check that it supports the triple, including direction, negation, and qualifiers.",
      "Resolve extracted entity mentions against existing canonical URIs via SKOS/embedding + blocking before minting new nodes.",
      "Stage every batch in a quarantine Named Graph, run SHACL validation and precision spot-checks, and promote atomically.",
    ],
    antiPatterns: [
      "Letting an LLM invent free-form predicates (`works_with`, `collaborated_on`, `partnered_at`), fracturing graph queries across dozens of near-synonyms.",
      "Writing raw LLM-extracted triples directly into the production knowledge graph without SHACL, span verification, or entailment checks.",
      "Measuring extraction quality only on recall while ignoring false-positive edges that poison multi-hop traversal.",
      "Dropping confidence scores and source offsets so human stewards cannot audit or repair bad extractions.",
    ],
    triggerPhrases: ["llm knowledge graph extraction", "triple extraction pipeline", "triple hallucination guard", "ontology guided extraction", "extract triples from text", "validate llm extracted graph"],
    companionTerms: ["owl-rdf-triples-shacl-shapes", "provenance-prov-o-named-graphs", "canonical-uri-entity-resolution"],
    relatedTerms: ["structured-outputs-constrained", "hallucination-faithfulness-vs-factuality", "deterministic-guardrails", "graphrag-community-summaries-multihop"],
    promptRule: "Gate LLM triple extraction behind a closed ontology predicate allowlist, canonical entity linking, verbatim span and entailment checks, and staging SHACL validation before graph commit.",
    promptAvoid: "writing raw LLM-extracted triples directly into production or letting the model invent free-form predicate types.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Audit LLM-extracted triples against ontology allowlists, canonical URI resolution, verbatim source spans, and textual entailment before promotion.",
      strictModeToggleLabel: "Enforce predicate allowlist + verbatim span and entailment checks",
      cases: [
        {
          id: "unconstrained-extract",
          prompt: "Text: 'In Q2, Northstar Bio partnered with Helio Labs to evaluate a Phase-1 peptide candidate.'",
          outputExcerpt: "Extracted: (Northstar Bio, acquired, Helio Labs) [no span] | (Northstar, works_with_on, peptide) [invented predicate]",
          rubricChecks: [
            { criterion: "Predicate exists in approved ontology allowlist", humanPass: false, judgePass: false, failureMode: "Invented predicate 'works_with_on'" },
            { criterion: "Claim entailed by verbatim source span", humanPass: false, judgePass: true, failureMode: "Hallucinated 'acquired' from 'partnered with'" },
            { criterion: "Entities linked to canonical URIs", humanPass: false, judgePass: false, failureMode: "Raw string duplicate 'Northstar'" },
          ],
        },
        {
          id: "guarded-extract",
          prompt: "Text: 'In Q2, Northstar Bio partnered with Helio Labs to evaluate a Phase-1 peptide candidate.'",
          outputExcerpt: "Extracted: (urn:org:01J8C, ont:hasResearchCollaboration, urn:org:01J9F) [span 0..87, entailment: pass, SHACL: pass]",
          rubricChecks: [
            { criterion: "Predicate exists in approved ontology allowlist", humanPass: true, judgePass: true },
            { criterion: "Claim entailed by verbatim source span", humanPass: true, judgePass: true },
            { criterion: "Entities linked to canonical URIs", humanPass: true, judgePass: true },
          ],
        },
      ],
    },
  },
  {
    slug: "ontology-action-types-writeback",
    term: "Ontology action types",
    aka: ["kinetic ontology", "write-back governance", "typed ontology actions", "kinetic layer", "operational action layer"],
    domain: "ontology-knowledge-graphs",
    short: "Expose mutations only as typed ontology Actions with preconditions, RBAC/ABAC, dry-run checks, and audit logs.",
    definition: "Ontology Action types (such as `ApproveCreditLimit`, `RerouteShipment`, or `QuarantineBatch`) define how humans and AI agents safely change reality, not just how entities read; a semantic graph that includes them is called a kinetic ontology. Each Action type declares its target Object parameters, business preconditions, authorization rules, side-effect webhooks to systems of record, and rollback or compensation semantics. Routing every operational mutation through governed Action contracts eliminates shadow scripts and unsafe direct database writes while giving AI agents a bounded, auditable execution surface.",
    voiceLineage: {
      primaryVoice: "Palantir Ontology · Kinetic Operations",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A kinetic-ontology engineering pattern that turns operational state transitions into typed, policy-enforced, auditable Action contracts rather than raw database mutations.",
    },
    typicalValues: [
      "100% of agent and app mutations execute via versioned Action contracts with idempotency keys",
      "Mandatory dry-run / preview validation + human approval gate above configured blast-radius threshold",
      "Append-only immutable audit ledger recording actor, inputs, before/after object state, and rationale",
    ],
    implementationNotes: [
      "Model every allowed business mutation as a named Action type with strict typed inputs, object preconditions, and explicit side effects.",
      "Evaluate RBAC/ABAC policies and invariant checks server-side inside the Action executor — never trust client or LLM pre-checks.",
      "Require idempotency keys and two-phase dry-run preview before committing high-impact write-backs to external ERP/CRM systems.",
      "Emit every executed Action into an immutable audit log linked back to the affected Object URIs and triggering agent trace.",
    ],
    antiPatterns: [
      "Granting LLM agents raw SQL `UPDATE`/`DELETE` or unrestricted Cypher `SET` privileges against production object tables.",
      "Skipping idempotency keys on write-back webhooks so retries duplicate shipments, refunds, or inventory adjustments.",
      "Allowing high-blast-radius bulk Actions (e.g., repricing 50,000 SKUs) to auto-commit without human-in-the-loop review.",
      "Updating the ontology store locally without reconciling write-back failures against the authoritative system of record.",
    ],
    triggerPhrases: ["kinetic ontology", "ontology action types", "write back governance", "typed ontology actions", "let an agent write to production safely", "agent write back to ERP"],
    companionTerms: ["operational-ontology-objects-actions", "provenance-prov-o-named-graphs", "bitemporal-knowledge-graphs"],
    relatedTerms: ["dry-run-preview-commit-two-phase", "read-only-vs-write-tool-split", "idempotent-tool-call-keys", "audit-log-immutable-action-ledger", "human-in-the-loop-approval"],
    promptRule: "Route all human and agent state mutations through typed ontology Action contracts enforcing preconditions, RBAC/ABAC, idempotency keys, dry-run previews, and immutable audit logs.",
    promptAvoid: "giving LLM agents raw database write access or executing operational write-backs without idempotency and audit trails.",
    demoConfig: {
      archetype: "agent-loop-tracer",
      caption: "Compare an unguarded agent writing raw mutations directly to production against a governed kinetic ontology Action with dry-run, policy gates, and idempotent write-back.",
      budgetMaxSteps: 6,
      scenarios: [
        {
          id: "governed-action",
          label: "Governed Kinetic Action",
          steps: [
            { step: 1, actor: "planner", action: "Propose Action: RerouteShipment(id=SHP-9, carrier=CAR-4)", status: "ok", tokens: 320, latencyMs: 410 },
            { step: 2, actor: "guardrail", action: "Check preconditions: status == DELAYED & customs_cleared", status: "ok", tokens: 0, latencyMs: 12 },
            { step: 3, actor: "hook", action: "Verify ABAC policy + $5k cost cap -> dry-run preview diff", status: "ok", tokens: 0, latencyMs: 28 },
            { step: 4, actor: "tool", action: "Commit write-back with idempotency_key=act_8841 to WMS", status: "ok", tokens: 0, latencyMs: 145 },
            { step: 5, actor: "memory", action: "Append immutable audit ledger + update Shipment object", status: "ok", tokens: 0, latencyMs: 18 },
          ],
          outcome: { passed: true, summary: "Shipment rerouted safely with preconditions verified, idempotent WMS sync, and full audit trail." },
        },
        {
          id: "unguarded-direct-write",
          label: "Unguarded Direct DB Write",
          steps: [
            { step: 1, actor: "planner", action: "Generate raw SQL UPDATE shipments SET carrier='CAR-4' WHERE region='EU'", status: "ok", tokens: 290, latencyMs: 380 },
            { step: 2, actor: "tool", action: "Execute raw UPDATE without Action contract or row limit", status: "retry", tokens: 0, latencyMs: 890 },
            { step: 3, actor: "guardrail", action: "Downstream WMS rejects desynced carrier on 412 shipments; no rollback key", status: "blocked", tokens: 0, latencyMs: 65 },
          ],
          outcome: { passed: false, summary: "Missing Action boundary caused bulk corruption across 412 shipments and broke ontology/WMS parity." },
        },
      ],
    },
  },
  {
    slug: "stocks-flows-accumulation-delays",
    term: "Stocks and flows",
    aka: ["bathtub dynamics", "accumulation inertia", "rate vs level"],
    domain: "ontology-knowledge-graphs",
    short: "Separate stocks (accumulated levels) from flows (rates per time) because stocks carry inertia after inflows slow.",
    definition: "Every dynamic system is built from stocks — quantities you can count or measure at a single instant (inventory, active subscribers, open bug backlog, technical debt, carbon in the atmosphere) — and flows, which are rates of change per unit time (inflows adding to a stock, outflows draining it). Because a stock integrates the net difference between inflow and outflow over time, it creates physical and operational inertia: slowing an inflow does not shrink the stock until inflow drops below outflow. Confusing a flow with a stock leads leaders to expect instant results from policy changes or to overreact during the accumulation lag.",
    voiceLineage: {
      primaryVoice: "Donella Meadows · Systems Dynamics",
      voiceId: "meadows-ontology-systems",
      traditionNote: "The foundational stock-and-flow mental model explaining why accumulated levels carry inertia, act as buffers, and decouple inflows from immediate outflows.",
    },
    typicalValues: [
      "Stock units = count or mass (`tickets`, `USD`, `GB`); Flow units = stock per time (`tickets/day`, `USD/month`)",
      "Stock drains only when `inflow < outflow` (halving inflow while inflow > outflow still grows the stock)",
      "Mean residence time in steady state (Little's Law) = `long-run average stock / long-run average outflow rate`",
    ],
    implementationNotes: [
      "Audit every core dashboard and system model to tag each metric explicitly as a Stock (snapshot level) or a Flow (rate over period).",
      "Track both inflows and outflows alongside every critical stock (e.g., new tickets opened + resolved alongside total open backlog).",
      "Estimate mean residence time from steady-state averages for the same system before setting SLAs.",
      "Model conservation with average rates over each step (`Stock_t = Stock_{t-1} + (Inflow_t - Outflow_t) × Δt`) to spot uncounted flows.",
    ],
    antiPatterns: [
      "Cutting an inflow rate by 30% and panicking when the accumulated stock keeps rising because inflow still exceeds outflow.",
      "Tracking only a single stock (total MAU or total backlog) without measuring the gross inflow and outflow rates driving it.",
      "Adding stock units and flow units together or comparing a point-in-time balance against a monthly flow without time conversion.",
      "Trying to eliminate a stock instantaneously when the system's maximum outflow capacity bounds how fast it can drain.",
    ],
    triggerPhrases: ["stocks and flows", "accumulation delay", "bathtub dynamics", "rate vs level", "why backlog keeps growing", "system inertia stock"],
    companionTerms: ["reinforcing-feedback-compounding-loops", "balancing-feedback-goal-seeking-oscillation", "system-delays-bullwhip-phase-lag"],
    relatedTerms: ["growth-accounting-quick-ratio", "distributed-backpressure-flow-control", "feedback-loop-observability-indicators", "inventory-turnover-vs-dio"],
    promptRule: "Separate stocks (accumulated levels) from inflows and outflows (rates per unit time), verify conservation, and estimate mean residence time in steady state before judging policy impact.",
    promptAvoid: "expecting a stock to fall immediately when an inflow slows while still exceeding outflow.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "At T2, weekly bug inflow falls 42% from 120 to 70. The backlog grows if weekly outflow stays at 50 and shrinks if it rises to 90.",
      rowLabels: ["T0 (Steady-state averages)", "T1 (Surge)", "T2 (Cut inflow)", "T3 (Below outflow)", "T4 (Draining)"],
      colLabels: ["Inflow / wk", "Outflow / wk", "Net Flow", "Open Stock"],
      colorScale: "diverging",
      modes: [
        {
          id: "flow-cut-inertia",
          label: "Inflow Cut (Still > Outflow at T2)",
          cells: [
            [{ value: 5, display: "+50", detail: "Steady intake" }, { value: -5, display: "−50", detail: "Team capacity" }, { value: 0, display: "0", detail: "Equilibrium" }, { value: 2, display: "100", detail: "2.0 wk residence time" }],
            [{ value: 12, display: "+120", detail: "Release regression spike" }, { value: -5, display: "−50", detail: "Capacity fixed" }, { value: 7, display: "+70", detail: "Rapid accumulation", state: "warn" }, { value: 7, display: "170", detail: "Backlog jumps +70%", state: "warn" }],
            [{ value: 7, display: "+70", detail: "Hotfix cuts inflow 42%" }, { value: -5, display: "−50", detail: "Outflow unchanged" }, { value: 2, display: "+20", detail: "Still positive net flow!", state: "warn" }, { value: 9, display: "190", detail: "Stock STILL rises despite fix", state: "warn" }],
            [{ value: 3, display: "+30", detail: "Root cause patched" }, { value: -5, display: "−50", detail: "Steady resolution" }, { value: -2, display: "−20", detail: "Stock finally begins draining", state: "active" }, { value: 7, display: "170", detail: "Slow drain begins" }],
            [{ value: 3, display: "+30", detail: "Low inflow sustained" }, { value: -5, display: "−50", detail: "Steady resolution" }, { value: -2, display: "−20", detail: "Continued drain", state: "active" }, { value: 5, display: "150", detail: "2.5 wks to T0 at this net drain rate" }],
          ],
          summaryReadout: { label: "Peak stock timing", value: "T2 (190) — AFTER inflow fell" },
        },
        {
          id: "inflow-plus-outflow",
          label: "Cut Inflow + Boost Outflow",
          cells: [
            [{ value: 5, display: "+50", detail: "Steady intake" }, { value: -5, display: "−50", detail: "Team capacity" }, { value: 0, display: "0", detail: "Equilibrium" }, { value: 2, display: "100", detail: "2.0 wk residence time" }],
            [{ value: 12, display: "+120", detail: "Release regression spike" }, { value: -5, display: "−50", detail: "Capacity fixed" }, { value: 7, display: "+70", detail: "Rapid accumulation", state: "warn" }, { value: 7, display: "170", detail: "Backlog jumps +70%" }],
            [{ value: 7, display: "+70", detail: "Hotfix cuts inflow 42%" }, { value: -9, display: "−90", detail: "Swarm triage boosts outflow" }, { value: -2, display: "−20", detail: "Immediate negative net flow", state: "active" }, { value: 5, display: "150", detail: "Stock turns down at T2" }],
            [{ value: 3, display: "+30", detail: "Root cause patched" }, { value: -8, display: "−80", detail: "Sustained drain" }, { value: -5, display: "−50", detail: "Rapid recovery", state: "active" }, { value: 2, display: "100", detail: "Restored to baseline at T3" }],
            [{ value: 3, display: "+30", detail: "Low inflow" }, { value: -5, display: "−50", detail: "Normal staffing resumed" }, { value: -2, display: "−20", detail: "Healthy buffer" }, { value: 1, display: "80", detail: "1.6 wks of current outflow" }],
          ],
          summaryReadout: { label: "Baseline restored", value: "T3 (100) — net flow reversed early" },
        },
      ],
    },
  },
  {
    slug: "reinforcing-feedback-compounding-loops",
    term: "Reinforcing (positive) feedback loops & compounding dynamics",
    aka: ["reinforcing loop", "positive feedback loop", "compounding loop", "virtuous and vicious cycles"],
    domain: "ontology-knowledge-graphs",
    short: "Map self-amplifying compounding loops (virtuous or vicious) and identify the balancing limit before it stalls.",
    definition: "A reinforcing (positive) feedback loop amplifies changes that feed back through the loop: more of a stock generates a larger inflow (or smaller outflow), which can produce exponential growth in a virtuous cycle (network effects, viral referrals, data flywheels) or runaway collapse in a vicious spiral (retry storms, churn cascades, bank runs). Because no physical or business system compounds forever, every reinforcing loop eventually collides with a balancing constraint (market saturation, capacity ceiling, latency degradation, or trust erosion). Designing systems well means deliberately engineering virtuous compounding loops while installing circuit breakers on runaway vicious loops.",
    voiceLineage: {
      primaryVoice: "Donella Meadows · Feedback Structure",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A systems-dynamics lens distinguishing self-amplifying exponential engines from linear funnels and reminding builders that every reinforcing loop eventually hits a limit.",
    },
    typicalValues: [
      "Doubling time ≈ `70 / growth_rate_%_per_period` (Rule of 70) during unconstrained compounding",
      "Always pair every reinforcing loop diagram with its inevitable balancing limit (Limits to Growth)",
      "Vicious operational loops (retry storms, queue meltdown) require hard circuit-breaker damping",
    ],
    implementationNotes: [
      "Trace the closed causal chain of every claimed flywheel and verify that output genuinely feeds back into the next cycle's input.",
      "Measure loop gain per cycle. For `next = gain × current` with constant gain, values above 1 give exponential growth and values between 0 and 1 give decay.",
      "Pre-identify the first resource constraint or balancing loop that will cap a virtuous flywheel (latency, spam, liquidity, support capacity).",
      "Insert hard rate limits, exponential backoff with jitter, or load shedding to break vicious infrastructure feedback loops before cascade.",
    ],
    antiPatterns: [
      "Calling a one-way marketing funnel a flywheel when outputs do not causally generate new inputs.",
      "Extrapolating early exponential growth linearly or forever without modeling the upcoming saturation ceiling.",
      "Ignoring vicious reinforcing loops in distributed systems (slow DB -> client retries -> higher DB load -> slower DB).",
      "Trying to accelerate a stalling growth engine by pushing harder on the reinforcing loop instead of removing its active bottleneck.",
    ],
    triggerPhrases: ["reinforcing feedback loop", "positive feedback loop", "compounding flywheel", "virtuous vicious cycle", "retry storm spiral", "limits to growth loop"],
    companionTerms: ["stocks-flows-accumulation-delays", "balancing-feedback-goal-seeking-oscillation", "causal-loop-diagrams-polarity"],
    relatedTerms: ["growth-loops-vs-funnels", "retry-storm-adaptive-concurrency", "viral-coefficient-k-factor", "feedback-loop-selection-bias", "feedback-loop"],
    promptRule: "Verify that a claimed reinforcing loop is truly closed, quantify its cycle gain, map its limiting balancing constraint, and place circuit breakers on vicious spirals.",
    promptAvoid: "labeling linear funnels as flywheels or ignoring vicious self-amplifying failure loops like retry storms.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A data flywheel slows at capacity while unthrottled retries trigger collapse. Figures are illustrative: gain shows loop strength, while outside inflows and capacity limits also shape each state level.",
      rowLabels: ["Cycle 1", "Cycle 2", "Cycle 3", "Cycle 4"],
      colLabels: ["Loop Gain", "State Level", "System Health"],
      colorScale: "diverging",
      modes: [
        {
          id: "vicious-retry",
          label: "Vicious Loop: Retry Storm",
          cells: [
            [{ value: -2, display: "1.4×", detail: "Timeouts trigger immediate client retries" }, { value: -2, display: "1,400 rps", detail: "DB CPU hits 78%" }, { value: -3, display: "Latency 280ms", detail: "More requests cross timeout", state: "warn" }],
            [{ value: -5, display: "2.0×", detail: "Retry rate doubles load" }, { value: -5, display: "2,800 rps", detail: "Connection pool saturates" }, { value: -6, display: "Latency 1.4s", detail: "45% timeout rate", state: "warn" }],
            [{ value: -8, display: "3.1×", detail: "All clients retrying simultaneously" }, { value: -8, display: "6,200 rps", detail: "Lock contention collapse" }, { value: -9, display: "Outage (92% 5xx)", detail: "Runaway reinforcing spiral", state: "warn" }],
            [{ value: -10, display: "Unknown", detail: "No circuit breaker installed" }, { value: -10, display: "0 goodput", detail: "100% retry traffic" }, { value: -10, display: "Full brownout", detail: "Requires manual load shed", state: "warn" }],
          ],
          summaryReadout: { label: "Loop polarity", value: "Reinforcing (vicious collapse)" },
        },
        {
          id: "virtuous-flywheel",
          label: "Virtuous Loop: Ontology Flywheel",
          cells: [
            [{ value: 3, display: "1.2×", detail: "Better ontology links improve QA accuracy" }, { value: 3, display: "120 users", detail: "Early steward adoption" }, { value: 4, display: "78% trust", detail: "Corrections feed back to graph", state: "active" }],
            [{ value: 5, display: "1.35×", detail: "Steward edits raise coverage" }, { value: 5, display: "210 users", detail: "Cross-team queries grow" }, { value: 6, display: "86% trust", detail: "Higher reuse per Object", state: "active" }],
            [{ value: 7, display: "1.45×", detail: "Shared Objects cut integration cost" }, { value: 8, display: "410 users", detail: "New workflows adopt Actions" }, { value: 8, display: "93% trust", detail: "Compounding semantic moat", state: "active" }],
            [{ value: 4, display: "1.12×", detail: "Balancing limit: steward review queue" }, { value: 9, display: "540 users", detail: "Growth slows at review cap" }, { value: 7, display: "91% trust", detail: "Scale stewardship to unlock next tier" }],
          ],
          summaryReadout: { label: "Loop polarity", value: "Reinforcing (capped by steward queue)" },
        },
      ],
    },
  },
  {
    slug: "balancing-feedback-goal-seeking-oscillation",
    term: "Balancing (negative) feedback loops, goal-seeking & overshoot",
    aka: ["balancing feedback loop", "negative feedback loop", "goal-seeking loop", "overshoot and oscillation"],
    domain: "ontology-knowledge-graphs",
    short: "Stabilize a stock toward a goal via discrepancy correction, damped for delays and in-flight flow to avoid overshoot.",
    definition: "A balancing (negative) feedback loop senses the gap between a system's current stock and a desired goal, then triggers a corrective flow to close that gap — like a thermostat, an autoscaler, an inventory reorder policy, or an error-budget freeze. Balancing loops provide stability and resistance to disturbance, yet they become destructive when paired with unmodeled delays: if corrective action is aggressive while sensing or actuation lags behind, the system shoots past its target, reverses hard, and enters sustained overshoot and oscillation. Reliable control requires tuning gain and sampling interval to the system's dynamics and delays.",
    voiceLineage: {
      primaryVoice: "Donella Meadows · Control & Stability",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A cybernetic control principle showing that goal-seeking stability depends not just on having a target, but on keeping loop delay shorter than the corrective response period.",
    },
    typicalValues: [
      "Test gain and sampling interval together against system dynamics and sensing and actuation delays",
      "Include hysteresis / deadband (e.g., scale up > 75%, scale down < 50%) to stop threshold chattering",
      "Explicitly distinguish damped convergence, sustained oscillation, and runaway divergence in load tests",
    ],
    implementationNotes: [
      "Name the four parts of every balancing loop: target goal, monitored stock, sensing/actuation delay, and corrective actuator.",
      "For delayed actuation, test lower gain or a cooldown window. If you use integral control, add anti-windup when the actuator can saturate.",
      "Account for in-flight supply line (already-ordered inventory or booting pods) before computing the remaining gap to target.",
      "Monitor goal drift: if stakeholders quietly relax the target whenever the gap persists, the loop flips into an Eroding Goals trap.",
    ],
    antiPatterns: [
      "Ignoring the in-flight pipeline (reordering or scaling again because prior orders have not landed yet), guaranteeing severe overshoot.",
      "Setting zero hysteresis on autoscaling or alert thresholds, causing rapid flapping around the setpoint.",
      "Cranking up corrective aggression to fix a slow system when the real problem is sensing or actuation delay.",
      "Assuming a balancing loop exists just because a dashboard exists — without an explicit actuator and owner, the loop is open.",
    ],
    triggerPhrases: ["balancing feedback loop", "negative feedback loop", "overshoot and oscillation", "goal seeking system", "autoscaler oscillation", "in flight supply line"],
    companionTerms: ["stocks-flows-accumulation-delays", "system-delays-bullwhip-phase-lag", "feedback-loop-observability-indicators"],
    relatedTerms: ["pod-disruption-budget-autoscaling", "safety-stock-reorder-point", "reinforcing-feedback-compounding-loops", "causal-loop-diagrams-polarity", "feedback-loop"],
    promptRule: "Design every balancing loop with an explicit target, in-flight pipeline accounting, hysteresis deadbands, and gain and sampling interval tuned to system dynamics and delays.",
    promptAvoid: "ignoring in-flight corrective actions or cranking control gain on a delayed feedback loop.",
    demoConfig: {
      archetype: "agent-loop-tracer",
      caption: "An autoscaler that ignores pod warmup delay and in-flight boots thrashes between overload and 3× over-provisioning; accounting for the supply line converges smoothly.",
      budgetMaxSteps: 6,
      scenarios: [
        {
          id: "damped-supply-aware",
          label: "Damped + Supply-Line Aware",
          steps: [
            { step: 1, actor: "memory", action: "Read CPU stock = 84% (target 65%), in-flight pods = 0", status: "ok", tokens: 0, latencyMs: 10 },
            { step: 2, actor: "planner", action: "Compute damped delta: launch +4 pods (90s warmup tracked)", status: "ok", tokens: 0, latencyMs: 12 },
            { step: 3, actor: "guardrail", action: "Tick +30s: CPU still 82%, but 4 pods in-flight -> HOLD", status: "ok", tokens: 0, latencyMs: 8 },
            { step: 4, actor: "memory", action: "Tick +90s: 4 pods ready -> CPU settles at 64% inside deadband [55,75]", status: "ok", tokens: 0, latencyMs: 10 },
          ],
          outcome: { passed: true, summary: "Damped loop respected in-flight warmup and deadband, converging cleanly at 64% CPU with zero thrash." },
        },
        {
          id: "undamped-oscillation",
          label: "Undamped (Ignores Warmup Delay)",
          steps: [
            { step: 1, actor: "memory", action: "Read CPU = 84% (target 65%) -> launch +4 pods", status: "ok", tokens: 0, latencyMs: 10 },
            { step: 2, actor: "planner", action: "Tick +30s: CPU still 82% (pods booting) -> launch +4 MORE pods", status: "retry", tokens: 0, latencyMs: 12 },
            { step: 3, actor: "planner", action: "Tick +60s: CPU still 80% -> launch +4 MORE pods (12 booting!)", status: "retry", tokens: 0, latencyMs: 12 },
            { step: 4, actor: "tool", action: "Tick +150s: all 12 added pods ready, 3x the 4 needed (25 total) -> CPU drops to 44% -> kill 13 pods", status: "blocked", tokens: 0, latencyMs: 15 },
            { step: 5, actor: "guardrail", action: "Tick +180s: CPU spikes back to 91% -> another scale-up triggered", status: "halted", tokens: 0, latencyMs: 10 },
          ],
          outcome: { passed: false, summary: "Ignoring 90s actuation delay caused 3× over-scaling followed by sharp scale-down thrash." },
        },
      ],
    },
  },
  {
    slug: "system-delays-bullwhip-phase-lag",
    term: "Feedback delays",
    aka: ["bullwhip effect", "system delays", "phase lag instability", "information vs material delay"],
    domain: "ontology-knowledge-graphs",
    short: "Measure information and material delays across tiers so local batching does not amplify small ripples into swings.",
    definition: "System delays fall into two distinct classes: information delays (time to observe, aggregate, report, and trust a signal) and material delays (time to manufacture, ship, hire, or warm up capacity). When multiple tiers in a supply chain, data pipeline, or organization each react locally to delayed upstream signals, small end-user fluctuations amplify exponentially up the chain — the classic bullwhip effect — while phase-lagged corrections arrive 180 degrees out of sync and destabilize the very variance they tried to calm. Cutting information delay via shared real-time visibility and removing batch-order distortion stabilizes chains far better than increasing local safety buffers alone.",
    voiceLineage: {
      primaryVoice: "Peter Senge · System Delays & Dynamics",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A classic systems-thinking diagnosis of multi-echelon amplification demonstrating how local rational reactions to delayed signals generate systemic instability.",
    },
    typicalValues: [
      "Bullwhip variance ratio = `Var(Orders_tier) / Var(Demand_end)` > 1.0 signals amplification",
      "Separate information delay (report lag) from physical lead time (fulfillment lag) on every tier",
      "Direct end-demand sharing (POS / raw event feed) typically cuts upstream variance by 40–70%",
    ],
    implementationNotes: [
      "Stream end-customer demand directly to upstream tiers instead of letting each tier forecast off the noisy orders of the tier below it.",
      "Shorten batching intervals and eliminate artificial end-of-quarter quota spikes that inject synthetic waves into the chain.",
      "Track both information delay (metric latency) and material delay (execution lead time) explicitly in operational runbooks.",
      "Audit every automated control policy for phase lag: ensure a corrective action will not land after the transient disturbance has already reversed.",
    ],
    antiPatterns: [
      "Letting each tier independently forecast demand from its immediate downstream orders with zero end-demand visibility.",
      "Responding to temporary variance by cranking policy gain or doubling batch sizes, amplifying the next oscillation wave.",
      "Blaming downstream operators for erratic ordering when structural lead-time delays and monthly batching caused the wave.",
      "Confusing a 4-week reporting lag with a real operational trend and firing repeated interventions before the first one takes effect.",
    ],
    triggerPhrases: ["bullwhip effect", "system delays instability", "phase lag oscillation", "supply chain amplification", "information vs material delay", "delayed feedback overshoot"],
    companionTerms: ["balancing-feedback-goal-seeking-oscillation", "stocks-flows-accumulation-delays", "feedback-loop-observability-indicators"],
    relatedTerms: ["bullwhip-effect-amplification", "safety-stock-reorder-point", "lead-time-demand-distribution", "system-resilience-buffering-coupling"],
    promptRule: "Measure information and material delays across tiers, share raw end-demand directly upstream, damp control gain against lead time, and track order-to-demand variance ratios.",
    promptAvoid: "tuning aggressive control gain on delayed intermediate signals or letting multi-tier batching amplify demand noise.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A tiny 5% retail demand bump snowballs into a 60% factory swing under tiered delayed ordering, whereas shared end-demand visibility keeps every tier calm.",
      nodes: [
        { id: "pos", label: "End Demand (POS)", layer: "1. Retail", defaultLatencyMs: 10 },
        { id: "dist", label: "Distributor", layer: "2. Tier 1", defaultLatencyMs: 120 },
        { id: "whole", label: "Wholesaler", layer: "3. Tier 2", defaultLatencyMs: 240 },
        { id: "factory", label: "Factory Line", layer: "4. Supply", defaultLatencyMs: 480 },
      ],
      edges: [
        { from: "pos", to: "dist" },
        { from: "dist", to: "whole" },
        { from: "whole", to: "factory" },
      ],
      scenarios: [
        {
          id: "shared-pos",
          label: "Shared POS Visibility (Damped)",
          nodeStates: { pos: "healthy", dist: "healthy", whole: "healthy", factory: "healthy" },
          summaryMetric: { label: "Bullwhip variance ratio", value: "1.1× (stable)" },
          explanation: "All tiers observe real-time end-customer POS plus in-flight stock, absorbing a +5% retail bump with minimal order variance.",
        },
        {
          id: "delayed-tiered-orders",
          label: "Delayed Local Ordering (Bullwhip)",
          nodeStates: { pos: "healthy", dist: "degraded", whole: "degraded", factory: "failed" },
          summaryMetric: { label: "Bullwhip variance ratio", value: "8.4× (amplified)" },
          explanation: "Each tier adds safety cushion and batches weekly on 2-week delayed orders, turning +5% retail noise into a +60% factory boom-bust swing.",
        },
      ],
    },
  },
  {
    slug: "meadows-leverage-points-hierarchy",
    term: "Leverage points in complex systems (Meadows hierarchy)",
    aka: ["Meadows leverage points", "places to intervene in a system", "system leverage hierarchy", "structural leverage"],
    domain: "ontology-knowledge-graphs",
    short: "Intervene high in Meadows's hierarchy — information flows, rules, and goals — instead of tweaking parameters.",
    definition: "Donella Meadows ranked twelve places to intervene in a complex system in ascending order of leverage, from the weakest (12: numbers and parameter tweaks like thresholds or budgets) through feedback delays and loops (9–7), up to high-leverage structural levers: information flows (6: who sees what when), system rules and incentives (5), power to evolve structure (4), system goals (3), and governing paradigms (2–1). Most engineering and business teams spend 90% of their effort turning parameter knobs at level 12 because parameters are easy to change, even though changing one missing information feedback loop or misaligned incentive rule transforms behavior permanently at a fraction of the cost.",
    voiceLineage: {
      primaryVoice: "Donella Meadows · System Intervention",
      voiceId: "meadows-ontology-systems",
      traditionNote: "Donella Meadows's canonical twelve-level intervention ladder showing why altering information flows, rules, and goals outweighs tuning static numerical parameters.",
    },
    typicalValues: [
      "Low leverage (12–10): numeric thresholds, buffer sizes, static capacity tweaks",
      "Medium leverage (9–7): delay reduction, balancing loop strength, slowing runaway reinforcing gains",
      "High leverage (6–2): missing information flows, rules/incentives, self-organization rights, system goals",
    ],
    implementationNotes: [
      "Before proposing a parameter tweak (threshold, quota, headcount), classify your intervention on Meadows's 12-level ladder and ask whether an information-flow or rule change exists.",
      "Look for missing feedback loops first (Level 6): putting real-time cost, error, or latency visibility directly in front of the decision-maker often fixes behavior without new bureaucracy.",
      "Audit Level 5 rules and incentives: if compensation or promotion rewards a local metric, no amount of dashboard education will override the rule.",
      "Respect resistance: higher-leverage changes face stronger organizational inertia, so validate goals and incentives with leadership early.",
    ],
    antiPatterns: [
      "Endlessly tuning alert thresholds, cache TTLs, or sales commission percentages (Level 12) while leaving broken incentives (Level 5) intact.",
      "Publishing a weekly executive PDF report when real-time Level 6 feedback needs to reach the operator at the moment of action.",
      "Pushing a high-leverage goal change in the wrong direction — high leverage amplifies mistakes just as fast as improvements.",
      "Treating every problem as a paradigm crisis (Level 2) when a straightforward Level 6 information loop would resolve it in a week.",
    ],
    triggerPhrases: ["meadows leverage points", "places to intervene", "high leverage system change", "parameter tweak vs structural", "information flow leverage", "system rules and goals"],
    companionTerms: ["system-archetypes-fixes-shifting-burden", "bounded-rationality-suboptimization-traps", "feedback-loop-observability-indicators"],
    relatedTerms: ["outcome-vs-output-roadmap", "metric-gaming-goodharts-law", "goodhart-surrogate-metric-drift", "stocks-flows-accumulation-delays"],
    promptRule: "Classify proposed system interventions on Meadows's leverage hierarchy and prioritize missing information flows (L6), rules/incentives (L5), and system goals (L3) over repeated parameter tweaks (L12).",
    promptAvoid: "tuning numeric parameters endlessly while leaving broken feedback visibility or misaligned rules unchanged.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare Meadows intervention tiers across implementation speed, structural durability, resistance risk, and behavior-change leverage.",
      axes: ["Fast to deploy", "Low org resistance", "Durable behavior shift", "System-wide leverage"],
      options: [
        { id: "l12-params", label: "L12: Parameter Tweaks (Thresholds / Quotas)", scores: [96, 92, 22, 18], bestFor: "Emergency containment or fine-tuning an already sound structure", avoidWhen: "Underlying incentives or delays keep pushing behavior back" },
        { id: "l6-info", label: "L6: Information Flows (In-Loop Visibility)", scores: [76, 72, 78, 74], bestFor: "Fixing blind spots by showing consequences to the actor at decision time", avoidWhen: "Actors already see the truth but rules actively punish the right action" },
        { id: "l5-rules", label: "L5/L3: Rules, Incentives & System Goals", scores: [30, 28, 96, 98], bestFor: "Resolving chronic gaming, sub-optimization traps, and conflicting KPIs", avoidWhen: "A quick operational patch is needed before structural consensus exists" },
      ],
      presets: [
        { id: "urgent-patch", label: "Immediate 24h incident containment", recommendedOptionId: "l12-params", rationale: "Adjusting rate-limit or pool parameters deploys fastest with minimal coordination friction." },
        { id: "missing-feedback", label: "Operators unaware of downstream cost", recommendedOptionId: "l6-info", rationale: "Adding real-time cost/error feedback inside the developer workflow shifts behavior durably without org upheaval." },
        { id: "chronic-gaming", label: "Chronic metric gaming across teams", recommendedOptionId: "l5-rules", rationale: "Only rewriting incentive rules and shared system goals eliminates structural sub-optimization." },
      ],
    },
  },
  {
    slug: "causal-loop-diagrams-polarity",
    term: "Causal loop diagram",
    aka: ["CLD polarity", "feedback loop mapping", "loop dominance"],
    domain: "ontology-knowledge-graphs",
    short: "Map neutral variable nouns, S/O link polarities, and delays, counting O links to verify R vs. B loops.",
    definition: "A Causal Loop Diagram (CLD) visualizes the closed feedback structure of a complex system using directional variables, directed causal arrows labeled `S` (Same direction / `+`) or `O` (Opposite direction / `-`), explicit delay marks (`||`), and loop polarity badges (`R` for Reinforcing, `B` for Balancing). Loop polarity follows a strict algebraic parity rule: a closed loop with an even number (including zero) of `O` links is Reinforcing (`R`), whereas an odd number of `O` links is Balancing (`B`). Rigorous polarity verification and neutral noun naming prevent ambiguous spaghetti diagrams that look insightful on a whiteboard but encode inverted causal claims.",
    voiceLineage: {
      primaryVoice: "Peter Senge · Systems Mapping",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A visual systems-modeling grammar that makes hidden feedback assumptions explicit, testable, and algebraically checkable before teams commit to interventions.",
    },
    typicalValues: [
      "Every variable phrased as a measurable neutral noun (`incident backlog`, not `better quality`)",
      "Parity check: even count of `O` (`−`) links = Reinforcing (`R`); odd count = Balancing (`B`)",
      "Keep working CLDs focused to 6–15 variables and 2–4 named loops so loop dominance stays readable",
    ],
    implementationNotes: [
      "Name every node as a quantity that can go up or down (e.g., `customer trust`, `deployment lead time`), never as a verb phrase or directional statement.",
      "Verify each arrow in isolation: if A rises (holding other inputs constant), does B move in the Same (`S`) or Opposite (`O`) direction?",
      "Count the `O` links around every closed cycle to verify the `R` / `B` loop label mathematically.",
      "Annotate material and information delays (`||`) explicitly on the exact arrows where lag occurs, and note which loop currently dominates.",
    ],
    antiPatterns: [
      "Using directional phrases like 'growing debt' or 'reduced latency' as node names, making `S`/`O` polarity unreadable.",
      "Mislabelling a loop with two `O` links as Balancing (two negatives multiply to a Reinforcing loop!).",
      "Drawing open-ended arrow chains with zero closed loops and calling it a Causal Loop Diagram.",
      "Omitting delay markers on slow links, hiding the exact cause of oscillation or Fixes-That-Fail side effects.",
    ],
    triggerPhrases: ["causal loop diagram", "cld polarity", "reinforcing vs balancing polarity", "map feedback loops", "loop dominance diagram", "verify cld links"],
    companionTerms: ["reinforcing-feedback-compounding-loops", "balancing-feedback-goal-seeking-oscillation", "system-archetypes-fixes-shifting-burden"],
    relatedTerms: ["causal-dag-structural", "confounding-backdoor-criterion", "stocks-flows-accumulation-delays", "meadows-leverage-points-hierarchy"],
    promptRule: "Build Causal Loop Diagrams with neutral measurable variable nouns, verified S/O link polarities, explicit delay marks, and parity-checked R/B loop labels.",
    promptAvoid: "naming CLD nodes with directional verbs or mislabeling an even-O-link cycle as a Balancing loop.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Audit Causal Loop Diagrams for measurable neutral variable names, exact S/O polarity parity, and explicit delay markers.",
      strictModeToggleLabel: "Enforce algebraic parity check + neutral nouns",
      cases: [
        {
          id: "broken-cld",
          prompt: "Draft CLD: 'Less testing' --(S)--> 'More outages' --(O)--> 'Decreased team morale' --(O)--> 'Less testing'. Labeled: Balancing (B1).",
          outputExcerpt: "Diagram uses directional node names ('Less testing', 'Decreased team morale') and labels a loop with two O links as Balancing (B1), omitting delay marks.",
          rubricChecks: [
            { criterion: "Variables use neutral measurable nouns (no 'Less'/'More')", humanPass: false, judgePass: true, failureMode: "Judge accepted directional phrases as readable" },
            { criterion: "Loop parity correct (2 O links -> Reinforcing R, not B)", humanPass: false, judgePass: false, failureMode: "Double negative mislabeled as Balancing" },
            { criterion: "Material delays marked on slow links", humanPass: false, judgePass: false, failureMode: "Missing delay marker on morale lag" },
          ],
        },
        {
          id: "verified-cld",
          prompt: "Clean CLD: 'Test coverage' --(O)--> 'Production incidents' --(O, ||)--> 'Engineering morale' --(S)--> 'Test coverage'. Labeled: Reinforcing (R1).",
          outputExcerpt: "All variables are neutral measurable quantities; 2 O links verify R1 (vicious/virtuous spiral); morale lag marked with || delay.",
          rubricChecks: [
            { criterion: "Variables use neutral measurable nouns (no 'Less'/'More')", humanPass: true, judgePass: true },
            { criterion: "Loop parity correct (2 O links -> Reinforcing R, not B)", humanPass: true, judgePass: true },
            { criterion: "Material delays marked on slow links", humanPass: true, judgePass: true },
          ],
        },
      ],
    },
  },
  {
    slug: "system-archetypes-fixes-shifting-burden",
    term: "System archetypes (fixes that fail, shifting the burden, tragedy of the commons)",
    aka: ["system archetypes", "fixes that fail", "shifting the burden", "tragedy of the commons", "eroding goals"],
    domain: "ontology-knowledge-graphs",
    short: "Spot recurring feedback traps — Fixes That Fail, Shifting the Burden, Tragedy of the Commons, and Eroding Goals.",
    definition: "Complex organizations and technical platforms repeatedly fall into the same structural traps called system archetypes. In Fixes That Fail, a fast symptomatic patch relieves pain today while a delayed reinforcing side effect makes the original problem worse next quarter; in Shifting the Burden, reliance on the quick fix atrophies the capability needed for the fundamental solution. Tragedy of the Commons depletes a shared resource (such as a shared warehouse cluster or user notification channel) when individual teams capture local gains while socializing the degradation, and Eroding Goals lowers quality or SLO standards instead of closing performance gaps.",
    voiceLineage: {
      primaryVoice: "Peter Senge · System Archetypes",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A diagnostic library of recurring feedback structures enabling teams to name systemic traps early and replace addictive quick fixes with structural remedies.",
    },
    typicalValues: [
      "4 core operational archetypes: Fixes That Fail, Shifting the Burden, Tragedy of the Commons, Eroding Goals",
      "Every symptomatic patch requires an explicit sunset date + parallel investment in the fundamental fix",
      "Commons governance requires per-actor quotas, chargeback visibility, or bulkhead isolation",
    ],
    implementationNotes: [
      "When a recurring incident returns worse after each hotfix, map whether you are in Fixes That Fail or Shifting the Burden before applying another patch.",
      "Whenever a temporary workaround is approved, record its delayed side effects and fund the fundamental solution in the same cycle.",
      "Protect shared commons (notification channels, shared DBs, CI runners) via explicit budgets, rate limits, and team-level visibility rather than voluntary restraint.",
      "Lock external quality and SLO anchors so teams cannot close an uncomfortable gap by quietly relaxing the goal (Eroding Goals).",
    ],
    antiPatterns: [
      "Shipping repeated hero hotfixes without budgeting time to eliminate the underlying architectural defect (Shifting the Burden).",
      "Asking product teams to 'be mindful' of email fatigue or shared cluster load without enforcing commons quotas (Tragedy of the Commons).",
      "Raising p99 latency SLO targets from 200 ms to 800 ms every time performance slips (Eroding Goals).",
      "Treating recurring systemic breakdowns as isolated people errors rather than feedback-structure archetypes.",
    ],
    triggerPhrases: ["system archetypes", "fixes that fail", "shifting the burden", "tragedy of the commons", "eroding goals", "recurring quick fix trap"],
    companionTerms: ["causal-loop-diagrams-polarity", "meadows-leverage-points-hierarchy", "bounded-rationality-suboptimization-traps"],
    relatedTerms: ["multi-tenant-noisy-neighbor-isolation", "service-slo-error-budget", "technical-debt-product-allocation", "blameless-postmortem-five-whys-trap"],
    promptRule: "Diagnose recurring systemic failures against classic system archetypes — pairing any temporary symptomatic fix with an explicit sunset, commons quota, or anchored fundamental solution.",
    promptAvoid: "applying repeated symptomatic workarounds that atrophy root-cause capability or relaxing SLO goals to hide persistent gaps.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Contrast the four classic system archetypes by symptomatic trap versus structural remedy so recurring failure modes get fixed at the root.",
      rowLabels: ["Fixes That Fail", "Shifting the Burden", "Tragedy of the Commons", "Eroding Goals"],
      colLabels: ["Symptomatic Action", "Delayed Trap", "Structural Lever"],
      colorScale: "status",
      modes: [
        {
          id: "trap-pattern",
          label: "Unchecked Trap Pattern",
          cells: [
            [{ value: 3, display: "Skip tests to ship", detail: "Meets sprint deadline today", state: "warn" }, { value: 2, display: "Regression spike", detail: "Delayed bug wave steals next 3 sprints", state: "warn" }, { value: 2, display: "None applied", detail: "More crunch next sprint", state: "warn" }],
            [{ value: 3, display: "Manual ops script", detail: "Hides broken pipeline", state: "warn" }, { value: 2, display: "Skill atrophy", detail: "Nobody knows how to fix pipeline core", state: "warn" }, { value: 2, display: "Addiction loop", detail: "Hero firefighting becomes permanent", state: "warn" }],
            [{ value: 3, display: "Extra push promos", detail: "Each PM lifts local clicks", state: "warn" }, { value: 1, display: "Mass opt-outs", detail: "Shared notification channel dies for all", state: "warn" }, { value: 2, display: "Moral appeals", detail: "Voluntary restraint always fails", state: "warn" }],
            [{ value: 3, display: "Relax 99.9% SLO", detail: "Turns red dashboard green", state: "warn" }, { value: 2, display: "Normalized rot", detail: "Users churn as baseline drifts down", state: "warn" }, { value: 2, display: "Moving goalpost", detail: "Gap closed on paper only", state: "warn" }],
          ],
          summaryReadout: { label: "System trajectory", value: "Degrading despite local effort" },
        },
        {
          id: "structural-remedy",
          label: "Structural Counter-Move",
          cells: [
            [{ value: 8, display: "Timebox patch", detail: "Attach mandatory sunset + owner", state: "active" }, { value: 8, display: "Track rework %", detail: "Make delayed debt visible in-loop" }, { value: 9, display: "Fix root test gate", detail: "CI blocks untestable diffs", state: "active" }],
            [{ value: 8, display: "Cap toil budget", detail: "Strict ceiling on manual workarounds" }, { value: 8, display: "Invest in core", detail: "Parallel sprint allocation to root fix" }, { value: 9, display: "Retire crutch", detail: "Automate & rebuild core capability", state: "active" }],
            [{ value: 8, display: "Global send cap", detail: "Hard per-user weekly frequency cap", state: "active" }, { value: 8, display: "Opt-out attribution", detail: "Charge opt-outs back to sender" }, { value: 9, display: "Commons quota", detail: "Shared auction / priority rules", state: "active" }],
            [{ value: 8, display: "Anchor external", detail: "Tie SLO to customer retention floor", state: "active" }, { value: 8, display: "Error budget freeze", detail: "Halt feature push when SLO burns" }, { value: 9, display: "Close real gap", detail: "Fix reliability instead of target", state: "active" }],
          ],
          summaryReadout: { label: "System trajectory", value: "Structural root cause addressed" },
        },
      ],
    },
  },
  {
    slug: "bounded-rationality-suboptimization-traps",
    term: "Suboptimization",
    aka: ["bounded rationality", "local optimization trap", "sub-optimization", "siloed KPI optimization"],
    domain: "ontology-knowledge-graphs",
    short: "Align local incentives and visibility to whole-system flow so rational subsystems do not sub-optimize the whole.",
    definition: "Bounded rationality explains that every team, algorithm, or department makes sensible decisions using only the limited information, time horizon, and incentives visible from its corner of the system. When subsystems are rewarded on narrow local KPIs — such as procurement chasing cheapest unit cost regardless of defect returns, or an acquisition team maximizing raw signups regardless of churn — local optimization actively destroys global throughput (sub-optimization). Fixing sub-optimization never works by lecturing people to be less selfish; it requires broadening the information horizon and aligning local rules to the whole-system outcome.",
    voiceLineage: {
      primaryVoice: "Donella Meadows · System Traps",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A systems-design realism principle recognizing that locally rational actors inevitably sub-optimize the whole whenever incentives and visibility stop at departmental boundaries.",
    },
    typicalValues: [
      "Pair every local team KPI with an end-to-end system counter-metric (e.g., acquisition CPA + 90-day retained margin)",
      "Optimize bottlenecks at the system constraint rather than maximizing utilization on non-bottleneck steps",
      "Audit cross-team handoffs where one team's efficiency metric shifts hidden rework onto the next team",
    ],
    implementationNotes: [
      "Map the full end-to-end value flow before setting departmental KPIs so no local metric rewards dumping costs downstream.",
      "Replace isolated silo goals with shared cross-functional outcome metrics plus explicit guardrail counter-metrics.",
      "Expose downstream consequences (returns, support tickets, rework latency) directly in the upstream team's daily instrumentation.",
      "Never maximize utilization of non-bottleneck stages — idle buffer at non-constraints protects global flow.",
    ],
    antiPatterns: [
      "Rewarding a support team solely on average handle time, causing agents to close unresolved tickets that trigger 3× repeat contacts.",
      "Rewarding a data team on number of tables shipped while downstream analysts drown in duplicate broken definitions.",
      "Assuming that summing locally optimal component metrics produces a globally optimal system.",
      "Blaming 'silo mentality' on culture while preserving separate bonus plans that mathematically punish cooperation.",
    ],
    triggerPhrases: ["bounded rationality", "local optimization trap", "sub-optimization trap", "siloed kpis hurting whole", "global vs local optimum", "misaligned subsystem incentives"],
    companionTerms: ["meadows-leverage-points-hierarchy", "system-archetypes-fixes-shifting-burden", "feedback-loop-observability-indicators"],
    relatedTerms: ["metric-gaming-goodharts-law", "overall-evaluation-criterion", "north-star-vs-guardrail-metrics"],
    promptRule: "Audit local KPIs and algorithms for bounded-rationality sub-optimization, aligning incentives and upstream visibility to end-to-end system throughput and counter-metrics.",
    promptAvoid: "maximizing local departmental efficiency metrics that shift hidden rework, churn, or defects downstream.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Locally optimizing top-of-funnel ad clicks and fast ticket closure looks great in silo dashboards while cutting retained net value in half.",
      modes: [
        {
          id: "local-silos",
          label: "Local Silo Optimization",
          steps: [
            { label: "Cheap incentive signups", count: 10000, pctOfStart: 100, dropoffNote: "Marketing hits low-CPA bonus" },
            { label: "Complete onboarding", count: 2500, pctOfStart: 25, dropoffNote: "Low-intent traffic bounces" },
            { label: "Resolved support (1st contact)", count: 1000, pctOfStart: 10, dropoffNote: "Support optimizes short handle time" },
            { label: "Retained Day-90 customers", count: 600, pctOfStart: 6, dropoffNote: "Global throughput crushed" },
          ],
          headlineMetric: { label: "Day-90 retained yield", value: "6.0% (600)" },
        },
        {
          id: "system-aligned",
          label: "Whole-System Aligned",
          steps: [
            { label: "Qualified ICP signups", count: 5000, pctOfStart: 100, dropoffNote: "Marketing measured on D90 value" },
            { label: "Complete onboarding", count: 3200, pctOfStart: 64, dropoffNote: "Higher fit + shared activation goal" },
            { label: "Resolved support (1st contact)", count: 2600, pctOfStart: 52, dropoffNote: "Support measured on reopen rate" },
            { label: "Retained Day-90 customers", count: 1800, pctOfStart: 36, dropoffNote: "3× more retained customers" },
          ],
          headlineMetric: { label: "Day-90 retained yield", value: "36.0% (1,800)" },
        },
      ],
    },
  },
  {
    slug: "system-resilience-buffering-coupling",
    term: "System resilience",
    aka: ["tight vs loose coupling", "buffers and redundancy", "slack vs efficiency"],
    domain: "ontology-knowledge-graphs",
    short: "Keep intentional slack, bounded buffers, and loose coupling so local shocks absorb instead of cascading.",
    definition: "Resilience is a complex system's capacity to absorb shocks, recover, and keep functioning across changing environments — distinct from static efficiency, which squeezes out every idle buffer and redundant path to minimize short-term cost. Tightly coupled systems with zero slack propagate a single local fault (a supplier delay, queue spike, or single-region outage) instantaneously across the entire network, whereas loosely coupled architectures use queues, bulkheads, diverse redundancy, and right-sized buffers to contain blast radius. Because buffers carry holding cost and add inertia if oversized, resilient engineering trades peak theoretical efficiency for survivable headroom.",
    voiceLineage: {
      primaryVoice: "Donella Meadows · Complex System Resilience",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A resilience principle warning that stripping away buffers, diversity, and loose coupling in pursuit of short-term lean efficiency turns minor shocks into systemic collapses.",
    },
    typicalValues: [
      "Headroom target: keep steady-state critical resource utilization <= 60–70% to absorb 1.5–2× shock spikes",
      "Prefer asynchronous queues + bulkhead isolation between independently failing domains",
      "Diverse redundancy (multi-AZ / dual supplier) beats correlated single-mode backup",
    ],
    implementationNotes: [
      "Identify tightly coupled synchronous chains where a single slow dependency blocks upstream callers, and decouple with bounded queues, circuit breakers, or caches.",
      "Size buffers deliberately: large enough to ride out p99 shock durations, small enough not to create sluggish inertia or stale inventory.",
      "Audit redundancy for hidden shared failure modes (two 'independent' services sharing one DNS provider, auth database, or tier-2 supplier).",
      "Run periodic chaos or supply-disruption game days to prove resilience mechanisms actually engage under stress.",
    ],
    antiPatterns: [
      "Eliminating all safety stock, compute headroom, and fallback paths to hit a short-term cost KPI, leaving zero shock absorption.",
      "Running synchronous multi-hop RPC chains across five services without timeouts, circuit breakers, or bulkheads.",
      "Building oversized unbounded queues that hide overload until memory exhausts or latency grows to hours.",
      "Claiming redundancy when backup components share the exact same single point of failure.",
    ],
    triggerPhrases: ["system resilience", "tight vs loose coupling", "buffers and redundancy", "slack vs efficiency tradeoff", "cascading failure coupling", "shock absorption system"],
    companionTerms: ["stocks-flows-accumulation-delays", "shortest-path-reachability-impact-graph", "graph-centrality-pagerank-betweenness"],
    relatedTerms: ["service-circuit-breaker-bulkhead", "cell-based-architecture-blast-radius", "graceful-degradation-static-stability", "chaos-engineering-blast-radius"],
    promptRule: "Design intentional headroom, bounded buffers, diverse redundancy, and loose bulkhead coupling to absorb shocks rather than hyper-optimizing tight synchronous chains.",
    promptAvoid: "stripping away all safety buffers for short-term efficiency or sharing hidden single points of failure across redundant paths.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Balance steady-state unit cost, operational agility, shock absorption, and zero-downtime survivability across coupling and redundancy designs.",
      axes: ["Low steady-state cost", "Fast change agility", "Shock absorption", "Zero-downtime survival"],
      options: [
        { id: "lean-tight", label: "Zero-Buffer Tight Coupling", scores: [96, 72, 18, 15], bestFor: "Predictable, low-consequence internal batch jobs with negligible outage cost", avoidWhen: "Traffic bursts, upstream jitter, or customer-facing SLAs apply" },
        { id: "buffered-loose", label: "Buffered Loose Coupling + Bulkheads", scores: [68, 86, 88, 72], bestFor: "Most production systems balancing cost, team autonomy, and fault containment", avoidWhen: "Strict active-active multi-region RPO=0 failover is mandatory" },
        { id: "active-active", label: "Full Active-Active Diverse Redundancy", scores: [25, 38, 95, 98], bestFor: "Mission-critical payments, grid control, or life-safety infrastructure", avoidWhen: "Budget and engineering complexity cannot justify dual-stack operation" },
      ],
      presets: [
        { id: "dev-batch", label: "Non-critical internal nightly batch", recommendedOptionId: "lean-tight", rationale: "Lowest unit cost wins when transient retries have no customer blast radius." },
        { id: "saas-core", label: "High-growth SaaS operational platform", recommendedOptionId: "buffered-loose", rationale: "Bounded queues, headroom, and bulkheads isolate faults while keeping change velocity high." },
        { id: "tier0-payments", label: "Tier-0 global settlement ledger", recommendedOptionId: "active-active", rationale: "Diverse active-active redundancy is required when regional failure must not drop transactions." },
      ],
    },
  },
  {
    slug: "feedback-loop-observability-indicators",
    term: "Leading and lagging indicators",
    aka: ["leading vs lagging indicators", "feedback loop observability", "early warning signals", "loop health metrics"],
    domain: "ontology-knowledge-graphs",
    short: "Pair leading signals such as queue depth and inflow with lagging outcomes so teams steer loops before damage grows.",
    definition: "Lagging indicators measure outcomes that have already materialized (quarterly churn, monthly revenue, post-incident outage minutes), making them essential for accountability but far too slow for real-time steering. Leading indicators can include upstream inflows, backlog, queue residence times, rework rates, and saturation ratios — giving operators actionable warning while a balancing correction can still converge smoothly. True feedback-loop observability links leading signals, active loop delays, and lagging outcomes into one causal view so teams see when loop dominance is shifting before the headline KPI falls off a cliff.",
    voiceLineage: {
      primaryVoice: "Peter Senge · Learning Systems",
      voiceId: "meadows-ontology-systems",
      traditionNote: "A learning-organization observability discipline pairing lagging outcome stocks with upstream leading flow signals so interventions arrive inside the system's steering window.",
    },
    typicalValues: [
      "Pair every lagging KPI with 2–3 verified causal leading indicators (inflows, residence time, saturation)",
      "Validate lead time empirically via cross-correlation lag (e.g., leading signal moves 14–30 days ahead of the lagging outcome)",
      "Every leading alert maps to a named owner and an explicit balancing action, not a passive chart",
    ],
    implementationNotes: [
      "Distinguish true leading indicators (upstream signals that predict later outcomes) from noisy vanity metrics that never correlate with outcomes.",
      "Instrument loop health directly: track inflow/outflow ratio, residence time, in-flight backlog, and intervention lag on every critical system.",
      "Review leading and lagging pairs together in operational cadences so teams verify whether upstream improvements actually translate downstream.",
      "Alert on leading saturation and net-flow sign flips (inflow > outflow sustained) instead of waiting for lagging SLA breaches.",
    ],
    antiPatterns: [
      "Steering a fast-moving product or platform exclusively off lagging quarterly financials or 90-day churn reports.",
      "Choosing 'leading indicators' by intuition without empirically checking that they precede and predict the lagging outcome.",
      "Alerting on lagging symptoms after the buffer is exhausted, when recovery takes 10× longer than an early flow correction.",
      "Separating leading operational metrics and lagging business KPIs onto disconnected dashboards owned by different teams.",
    ],
    triggerPhrases: ["leading vs lagging indicators", "feedback loop observability", "early warning system metrics", "steer before kpi drops", "loop health dashboard", "upstream flow indicator"],
    companionTerms: ["stocks-flows-accumulation-delays", "system-delays-bullwhip-phase-lag", "meadows-leverage-points-hierarchy"],
    relatedTerms: ["north-star-metric-input-tree", "multi-window-burn-rate-alerting", "red-use-golden-signals-metrics", "operational-ontology-objects-actions"],
    promptRule: "Pair every lagging outcome metric with empirically validated leading flow, queue, and delay indicators tied to an explicit owner and balancing action.",
    promptAvoid: "steering complex systems solely by lagging outcome reports or tracking unvalidated vanity metrics as leading indicators.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Tracking upstream warning signals triggers a balancing fix weeks before quarterly net revenue retention visibly declines.",
      nodes: [
        { id: "inflow", label: "Leading: Onboarding Friction", layer: "1. Flow", defaultLatencyMs: 5 },
        { id: "queue", label: "Leading: Ticket Residence Time", layer: "2. Queue", defaultLatencyMs: 15 },
        { id: "act", label: "Balancing Actuator", layer: "3. Loop", defaultLatencyMs: 30 },
        { id: "stock", label: "Lagging: Quarterly NRR", layer: "4. Outcome", defaultLatencyMs: 90 },
      ],
      edges: [
        { from: "inflow", to: "queue" },
        { from: "queue", to: "act" },
        { from: "act", to: "stock" },
      ],
      scenarios: [
        {
          id: "leading-instrumented",
          label: "Leading Flow Observability",
          nodeStates: { inflow: "degraded", queue: "degraded", act: "healthy", stock: "healthy" },
          summaryMetric: { label: "Detection lead time", value: "28 days early" },
          explanation: "Spike in onboarding drop-off and ticket residence time fires the balancing actuator in week 1, protecting quarterly NRR before churn accumulates.",
        },
        {
          id: "lagging-only",
          label: "Lagging-Only Steering",
          nodeStates: { inflow: "failed", queue: "failed", act: "skipped", stock: "failed" },
          summaryMetric: { label: "Detection lead time", value: "0 days (post-mortem)" },
          explanation: "Without leading flow alerts, the actuator stays idle until quarterly NRR drops 6 points — by which time lost cohorts cannot be recovered.",
        },
      ],
    },
  },
  {
    slug: "feedback-loop",
    term: "Feedback loop",
    aka: ["feedback cycle", "closed-loop system", "positive and negative feedback", "circular causality"],
    domain: "ontology-knowledge-graphs",
    short: "A feedback loop occurs when a system's output becomes an input that changes what the system does next.",
    definition: "A feedback loop is a chain of causes that returns to change its starting point. A reinforcing loop amplifies the original change, while a balancing loop pushes against it. Positive and negative describe these directions, not whether the result is desirable. Trace a small change around the whole loop before deciding how to intervene.",
    voiceLineage: {
      primaryVoice: "Palantir Ontology · Feedback loop",
      voiceId: "meadows-ontology-systems",
      traditionNote: "Systems thinking traces how the consequences of a decision change the conditions under which the next decision is made."
    },
    typicalValues: [
      "Reinforcing or positive feedback makes an initial change larger.",
      "Balancing or negative feedback counters an initial change.",
      "A measurement closes a loop only when it influences an action that affects what gets measured."
    ],
    implementationNotes: [
      "Name the quantity that changes, such as the water level in a tank.",
      "Identify who or what observes that quantity and decides how to respond.",
      "Trace how the response changes the quantity at the next observation.",
      "Increase the starting quantity slightly and check whether the response reinforces or opposes that increase.",
      "Record any delay between the action and its observed effect."
    ],
    antiPatterns: [
      "Calling a dashboard a feedback loop without identifying a response leaves the decision process unspecified.",
      "Treating positive feedback as desirable can turn a correction into a runaway increase.",
      "Classifying the loop from a single connection can reverse the diagnosis of the whole cycle.",
      "Ignoring response delays can cause repeated corrections that overshoot the target."
    ],
    triggerPhrases: [
      "how does a feedback loop work",
      "positive vs negative feedback",
      "why does the fix make the problem worse",
      "how to close the feedback loop",
      "reinforcing or balancing loop",
      "output becomes the next input"
    ],
    companionTerms: [
      "reinforcing-feedback-compounding-loops",
      "balancing-feedback-goal-seeking-oscillation",
      "causal-loop-diagrams-polarity"
    ],
    relatedTerms: [
      "stocks-flows-accumulation-delays",
      "system-delays-bullwhip-phase-lag",
      "meadows-leverage-points-hierarchy",
      "feedback-loop-observability-indicators"
    ],
    promptRule: "Trace the output through the decision and action that change the next input. Test a small change to classify the loop as reinforcing or balancing, and identify response delays.",
    promptAvoid: "equating positive with good, labeling a one-way measurement as feedback, or classifying a loop from one link",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A tank holds 12 liters against a target of 10. At each check, the controller either adds or removes the excess, with no other flows or delays.",
      rowLabels: ["First check", "Second check"],
      colLabels: ["Before (L)", "Action (L)", "After (L)"],
      colorScale: "status",
      modes: [
        {
          id: "reinforcing",
          label: "Add the excess",
          cells: [
            [
              {
                value: 12,
                display: "12",
                detail: "The tank starts 2 liters above target.",
                state: "warn"
              },
              {
                value: 2,
                display: "+2",
                detail: "The controller adds the 2-liter excess.",
                state: "warn"
              },
              {
                value: 14,
                display: "14",
                detail: "The excess grows to 4 liters.",
                state: "warn"
              }
            ],
            [
              {
                value: 14,
                display: "14",
                detail: "The previous result becomes the next reading.",
                state: "warn"
              },
              {
                value: 4,
                display: "+4",
                detail: "The controller adds another 4 liters.",
                state: "warn"
              },
              {
                value: 18,
                display: "18",
                detail: "The tank is now 8 liters above target.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Final distance from target",
            value: "8 L above target"
          }
        },
        {
          id: "balancing",
          label: "Remove the excess",
          cells: [
            [
              {
                value: 12,
                display: "12",
                detail: "The tank starts 2 liters above target.",
                state: "warn"
              },
              {
                value: -2,
                display: "-2",
                detail: "The controller drains the 2-liter excess.",
                state: "active"
              },
              {
                value: 10,
                display: "10",
                detail: "The tank reaches its target.",
                state: "active"
              }
            ],
            [
              {
                value: 10,
                display: "10",
                detail: "The next reading equals the target.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "There is no excess to remove.",
                state: "active"
              },
              {
                value: 10,
                display: "10",
                detail: "The tank remains at its target.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Final distance from target",
            value: "0 L"
          }
        }
      ]
    }
  },
  {
    slug: "graph-database",
    term: "Graph database",
    aka: ["graph DB", "graph DBMS", "graph-oriented database", "graph data store"],
    domain: "ontology-knowledge-graphs",
    short: "A graph database stores things and their connections so queries can follow links between them.",
    definition: "A graph database represents things as nodes and their connections as relationships that queries can follow. A query that follows only a fixed number of links can miss connections farther away. SQL can also follow paths using recursive queries. Consider a graph database when exploring paths of varying length is central to the application and tests show an advantage over your existing database.",
    voiceLineage: {
      primaryVoice: "Palantir Ontology · Graph database",
      voiceId: "meadows-ontology-systems",
      traditionNote: "Graph-oriented data modeling starts with the connections people need to follow to answer a question."
    },
    typicalValues: [
      "For a direct lookup such as finding a service's owner, start with a relational join.",
      "For all direct and indirect dependencies, compare recursive SQL with a graph traversal.",
      "For a path search, specify the starting node, relationship types, direction and stopping condition.",
      "Benchmark both approaches on representative data before choosing a storage engine."
    ],
    implementationNotes: [
      "List the connection questions the application must answer.",
      "Draw the nodes and relationships involved in each question.",
      "Write a SQL baseline that returns the complete expected result.",
      "Implement the same questions in a candidate graph database.",
      "Compare correctness, query latency and maintenance effort on realistic connection patterns."
    ],
    antiPatterns: [
      "Choosing a graph database solely because tables have foreign keys adds migration work without establishing a benefit.",
      "Hard-coding the number of joins for an unrestricted dependency search omits deeper connections.",
      "Following every relationship type can include paths unrelated to the question.",
      "Counting paths as distinct destinations overcounts nodes reached by multiple routes.",
      "Testing only sparsely connected examples can hide expensive searches around highly connected nodes."
    ],
    triggerPhrases: [
      "when should I use a graph database",
      "graph database vs SQL joins",
      "find all indirect dependencies",
      "query relationships of unknown depth",
      "do I need Neo4j",
      "recursive SQL or graph traversal"
    ],
    companionTerms: ["graph-data-modeling", "lpg-vs-rdf-triple-stores", "recursive-cte-cycle-guard"],
    relatedTerms: [
      "shortest-path-reachability-impact-graph",
      "graph-traversal-supernodes-hop-explosion",
      "cypher-gql-sparql-index-free-adjacency",
      "knowledge-graph"
    ],
    promptRule: "Specify the paths, directions and stopping conditions the application needs. Compare a graph database with a correct SQL baseline on representative queries before choosing storage.",
    promptAvoid: "assuming connected data requires a graph database or using fixed-depth joins for unrestricted reachability",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Which services does shop depend on, directly or indirectly? A direct lookup misses stock and catalog. Recursive SQL finds all four services and provides a baseline for testing graph storage.",
      leftTable: {
        name: "dependencies",
        columns: ["service", "needs"],
        rows: [
          ["shop", "cart"],
          ["shop", "search"],
          ["cart", "stock"],
          ["search", "stock"],
          ["stock", "catalog"]
        ]
      },
      modes: [
        {
          id: "direct",
          label: "Follow one link",
          sqlSnippet: "SELECT needs AS dependency\nFROM dependencies\nWHERE service = 'shop'\nORDER BY dependency;",
          outputColumns: ["dependency"],
          outputRows: [
            ["cart"],
            ["search"]
          ],
          status: "warn",
          metricReadout: {
            label: "Distinct dependencies found",
            value: "2 of 4"
          }
        },
        {
          id: "recursive",
          label: "Follow every reachable link",
          sqlSnippet: "WITH RECURSIVE reachable(dependency) AS (\n  SELECT needs FROM dependencies\n  WHERE service = 'shop'\n  UNION\n  SELECT d.needs\n  FROM dependencies d\n  JOIN reachable r ON d.service = r.dependency\n)\nSELECT dependency FROM reachable\nORDER BY dependency;",
          outputColumns: ["dependency"],
          outputRows: [
            ["cart"],
            ["catalog"],
            ["search"],
            ["stock"]
          ],
          status: "ok",
          metricReadout: {
            label: "Distinct dependencies found",
            value: "4 of 4",
            delta: "2 additional services"
          },
          highlightRows: [1, 3]
        }
      ]
    }
  },
  {
    slug: "knowledge-graph",
    term: "Knowledge graph",
    aka: ["KG", "entity graph", "semantic knowledge graph", "enterprise knowledge graph"],
    domain: "ontology-knowledge-graphs",
    short: "A knowledge graph connects identifiable things with named relationships so you can query facts about them.",
    definition: "A knowledge graph is a network of identifiable people, places, objects or concepts connected by facts that say how they relate. Matching names alone can merge different people or organizations, and an unnamed link cannot tell you whether someone leads a team or belongs to it. Build a knowledge graph when answering recurring questions requires connecting facts across sources while preserving those distinctions.",
    voiceLineage: {
      primaryVoice: "Palantir Ontology · Knowledge graph",
      voiceId: "meadows-ontology-systems",
      traditionNote: "Knowledge representation gives entities stable identities and relationships explicit meanings so facts from different sources can be interpreted together."
    },
    typicalValues: [
      "Give each distinct entity a stable identifier, even when display names match.",
      "Express a fact as a subject, a named relationship and an object.",
      "Use separate relationship types for facts such as leads and belongs to.",
      "Start with a question that requires facts from more than one source."
    ],
    implementationNotes: [
      "Write a question the graph must answer, such as who leads the team responsible for Checkout.",
      "Identify the entity types and the facts needed to connect them.",
      "Map source records to stable entity identifiers and flag ambiguous matches for review.",
      "Define each relationship's meaning, direction and allowed endpoints.",
      "Test the answer with same-name entities and people who hold different roles."
    ],
    antiPatterns: [
      "Using display names as identifiers merges unrelated entities that share a name.",
      "Giving every connection the same generic label makes different roles indistinguishable.",
      "Creating a new entity for every mention splits facts about the same thing across disconnected records.",
      "Treating a shared document as proof of a specific relationship creates unsupported facts.",
      "Choosing storage before defining the questions can leave the graph unable to answer them."
    ],
    triggerPhrases: [
      "what is a knowledge graph",
      "how to connect facts across databases",
      "people with the same name getting merged",
      "how to model entities and relationships",
      "knowledge graph vs graph database",
      "when is a knowledge graph worth building"
    ],
    companionTerms: [
      "canonical-uri-entity-resolution",
      "operational-ontology-objects-actions",
      "provenance-prov-o-named-graphs"
    ],
    relatedTerms: [
      "graph-database",
      "owl-rdf-triples-shacl-shapes",
      "kg-extraction-hallucination-guards",
      "graphrag-community-summaries-multihop",
      "controlled-vocabularies-skos-disambiguation"
    ],
    promptRule: "Start with a question that connects facts across sources. Assign stable entity identifiers, define named and directed relationships, and test ambiguous names and roles.",
    promptAvoid: "merging entities by name alone, using generic links for distinct facts, or treating co-occurrence as proof of a relationship",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Who leads the team responsible for Checkout? Two teams share the name Core. The team identifier resolves the ambiguity, and the lead relationship excludes ordinary members.",
      leftTable: {
        name: "services",
        columns: ["service", "team_id", "team_name"],
        rows: [
          ["Checkout", "T1", "Core"],
          ["Search", "T2", "Core"]
        ]
      },
      rightTable: {
        name: "roles",
        columns: ["team_id", "team_name", "role", "person"],
        rows: [
          ["T1", "Core", "lead", "Mina"],
          ["T1", "Core", "member", "Omar"],
          ["T2", "Core", "lead", "Jo"]
        ]
      },
      modes: [
        {
          id: "names",
          label: "Match names and accept every role",
          sqlSnippet: "SELECT s.service, r.person\nFROM services s\nJOIN roles r ON s.team_name = r.team_name\nWHERE s.service = 'Checkout'\nORDER BY r.person;",
          outputColumns: ["service", "person"],
          outputRows: [
            ["Checkout", "Jo"],
            ["Checkout", "Mina"],
            ["Checkout", "Omar"]
          ],
          status: "error",
          metricReadout: {
            label: "People returned",
            value: "3",
            delta: "2 incorrect matches"
          },
          highlightRows: [0, 2]
        },
        {
          id: "identity-and-role",
          label: "Match team ID and follow the lead role",
          sqlSnippet: "SELECT s.service, r.person\nFROM services s\nJOIN roles r ON s.team_id = r.team_id\nWHERE s.service = 'Checkout'\n  AND r.role = 'lead'\nORDER BY r.person;",
          outputColumns: ["service", "person"],
          outputRows: [
            ["Checkout", "Mina"]
          ],
          status: "ok",
          metricReadout: {
            label: "People returned",
            value: "1",
            delta: "Correct team lead"
          }
        }
      ]
    }
  }
];
