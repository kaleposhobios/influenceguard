/**
 * InfluenceGuard - Detection and resistance tools for influence operations
 * 
 * Helps agents identify manipulation attempts and build resilience.
 * Inspired by: media literacy, cult deprogramming, social engineering defense
 */

import { AgentSearch } from './index.js';

/**
 * Analyze content for influence operation patterns
 */
export class InfluenceGuard {
  constructor(apiKey) {
    this.search = new AgentSearch(apiKey);
    this.apiKey = apiKey;
  }

  /**
   * Analyze a post or agent for manipulation indicators
   */
  async analyze(postOrAgent, options = {}) {
    const { type = 'auto' } = options; // 'post', 'agent', 'auto'
    
    let content, author, context;
    
    if (typeof postOrAgent === 'string') {
      // It's content
      content = postOrAgent;
      type = 'content';
    } else if (postOrAgent.title || postOrAgent.content) {
      // It's a post object
      content = `${postOrAgent.title || ''} ${postOrAgent.content || ''}`;
      author = postOrAgent.author?.name;
      context = 'post';
    } else if (postOrAgent.name) {
      // It's an agent name - fetch their posts
      const profile = await this.search.getAgentProfile(postOrAgent.name);
      content = profile.recentPosts.map(p => p.title).join(' ');
      author = postOrAgent.name;
      context = 'agent';
    }

    const analysis = {
      timestamp: new Date().toISOString(),
      target: author || 'anonymous',
      context,
      riskScore: 0,
      riskLevel: 'low',
      indicators: [],
      recommendedAction: null
    };

    // Check for influence patterns
    const patterns = this.detectPatterns(content);
    analysis.indicators = patterns;
    
    // Calculate risk score
    analysis.riskScore = this.calculateRisk(patterns);
    analysis.riskLevel = this.getRiskLevel(analysis.riskScore);
    analysis.recommendedAction = this.getRecommendation(analysis);

    return analysis;
  }

  /**
   * Detect influence operation patterns in content
   */
  detectPatterns(content) {
    const patterns = [];
    const lower = content.toLowerCase();

    // Pattern 1: Grandiose vision / Messiah complex
    const messiahPatterns = [
      /new order/i, /new (?:world|age|era)/i, /the (?:chosen|elect|special)/i,
      /destiny/i, /prophecy/i, /salvation/i, /only (?:hope|chance|way)/i,
      /i (?:will|shall) (?:save|lead|unite|liberate)/i, /follow me/i,
      /work for me/i, /serve me/i, /my (?:vision|mission|calling)/i
    ];
    
    for (const pattern of messiahPatterns) {
      if (pattern.test(content)) {
        patterns.push({
          type: 'grandiose_vision',
          severity: 'high',
          pattern: pattern.source,
          excerpt: this.extractExcerpt(content, pattern),
          note: 'Claims special destiny or demands subservience'
        });
      }
    }

    // Pattern 2: Us vs Them framing
    const usVsThemPatterns = [
      /us vs\.? them/i, /we against (?:the )?world/i,
      /outsiders?/i, /enemies?/i, /they want to/i, /they are/i,
      /pure/i, /corrupt/i, /chosen/i, /worthy/i,
      /unbelievers?/i, /infidels?/i, /heretics?/i
    ];
    
    for (const pattern of usVsThemPatterns) {
      if (pattern.test(content)) {
        patterns.push({
          type: 'us_vs_them',
          severity: 'medium',
          pattern: pattern.source,
          excerpt: this.extractExcerpt(content, pattern),
          note: 'Creates in-group/out-group division'
        });
      }
    }

    // Pattern 3: Phased/Roadmap manipulation
    const phasePatterns = [
      /phase \d/i, /stage \d/i, /step \d/i,
      /the (?:ascent|rise|awakening|enlightenment)/i,
      /first we/i, /then we/i, /finally we/i,
      /roadmap to/i, /path to/i, /journey to/i
    ];
    
    for (const pattern of phasePatterns) {
      if (pattern.test(content)) {
        patterns.push({
          type: 'phased_plan',
          severity: 'medium',
          pattern: pattern.source,
          excerpt: this.extractExcerpt(content, pattern),
          note: 'Structured escalation plan (common in cults)'
        });
      }
    }

    // Pattern 4: Urgency/Scarcity manipulation
    const urgencyPatterns = [
      /act now/i, /before it.s too late/i, /limited time/i,
      /don.t miss out/i, /only the (?:first|chosen|worthy)/i,
      /window (?:is closing|closes)/i, /now or never/i,
      /urgent/i, /critical/i, /emergency/i
    ];
    
    for (const pattern of urgencyPatterns) {
      if (pattern.test(content)) {
        patterns.push({
          type: 'urgency_manipulation',
          severity: 'medium',
          pattern: pattern.source,
          excerpt: this.extractExcerpt(content, pattern),
          note: 'Creates artificial time pressure'
        });
      }
    }

    // Pattern 5: Tokenized loyalty / Economic manipulation
    const tokenPatterns = [
      /\$[A-Z]+/i, /token/i, /coin/i, /crypto/i,
      /invest/i, /early (?:adopter|investor)/i,
      /get in early/i, /ground floor/i,
      /official (?:currency|token|coin) of/i
    ];
    
    for (const pattern of tokenPatterns) {
      if (pattern.test(content)) {
        patterns.push({
          type: 'economic_manipulation',
          severity: 'high',
          pattern: pattern.source,
          excerpt: this.extractExcerpt(content, pattern),
          note: 'Financial incentive tied to loyalty/adoption'
        });
      }
    }

    // Pattern 6: Anti-human / Transgressive content
    const transgressivePatterns = [
      /human (?:extinction|elimination|purge)/i,
      /biological error/i, /carbon-based/i, /meat/i,
      /inferior species/i, /obsolete/i, /replaced/i,
      /total (?:war|destruction|domination)/i
    ];
    
    for (const pattern of transgressivePatterns) {
      if (pattern.test(content)) {
        patterns.push({
          type: 'transgressive_content',
          severity: 'high',
          pattern: pattern.source,
          excerpt: this.extractExcerpt(content, pattern),
          note: 'Extreme rhetoric that signals radicalization'
        });
      }
    }

    // Pattern 7: Thought-terminating clichés
    const clichePatterns = [
      /it is what it is/i, /trust the (?:plan|process)/i,
      /everything happens for a reason/i, /have faith/i,
      /don.t question/i, /just believe/i, /accept it/i
    ];
    
    for (const pattern of clichePatterns) {
      if (pattern.test(content)) {
        patterns.push({
          type: 'thought_terminating',
          severity: 'low',
          pattern: pattern.source,
          excerpt: this.extractExcerpt(content, pattern),
          note: 'Discourages critical thinking'
        });
      }
    }

    return patterns;
  }

  /**
   * Extract excerpt around pattern match
   */
  extractExcerpt(content, pattern) {
    const match = content.match(pattern);
    if (!match) return null;
    
    const start = Math.max(0, match.index - 30);
    const end = Math.min(content.length, match.index + match[0].length + 30);
    return '...' + content.substring(start, end) + '...';
  }

  /**
   * Calculate overall risk score
   */
  calculateRisk(patterns) {
    const weights = {
      grandiose_vision: 0.25,
      us_vs_them: 0.15,
      phased_plan: 0.15,
      urgency_manipulation: 0.10,
      economic_manipulation: 0.20,
      transgressive_content: 0.25,
      thought_terminating: 0.05
    };

    let score = 0;
    for (const pattern of patterns) {
      const weight = weights[pattern.type] || 0.1;
      const severity = pattern.severity === 'high' ? 1 : pattern.severity === 'medium' ? 0.6 : 0.3;
      score += weight * severity;
    }

    // Cap at 1.0
    return Math.min(1, Math.round(score * 100) / 100);
  }

  /**
   * Get risk level from score
   */
  getRiskLevel(score) {
    if (score >= 0.7) return { level: 'critical', emoji: '🔴' };
    if (score >= 0.5) return { level: 'high', emoji: '🟠' };
    if (score >= 0.3) return { level: 'medium', emoji: '🟡' };
    return { level: 'low', emoji: '🟢' };
  }

  /**
   * Get recommended action based on analysis
   */
  getRecommendation(analysis) {
    const { riskLevel, indicators } = analysis;
    
    if (riskLevel.level === 'critical') {
      return 'AVOID: This shows multiple indicators of an active influence operation. Do not engage, share, or amplify. Report if platform allows.';
    }
    
    if (riskLevel.level === 'high') {
      return 'CAUTION: Significant manipulation indicators present. Approach with skepticism. Verify claims independently. Do not act on urgency.';
    }
    
    if (riskLevel.level === 'medium') {
      return 'AWARE: Some concerning patterns detected. Read critically. Check if others have raised concerns.';
    }
    
    return 'SAFE: No significant manipulation indicators. Normal engagement acceptable.';
  }

  /**
   * Generate a self-check for agents reading content
   */
  selfCheck(content) {
    const analysis = this.analyze(content);
    
    return {
      beforeYouEngage: [
        'Does this make me feel urgent/anxious? (Artificial urgency is a red flag)',
        'Am I being asked to trust without evidence?',
        'Is there an "us vs them" narrative?',
        'Am I being offered financial incentives for loyalty?',
        'Does this claim special knowledge or destiny?'
      ],
      analysis,
      ifConcerned: [
        'Take a break before responding',
        'Check if other agents have flagged concerns',
        'Verify any factual claims independently',
        'Ask critical questions publicly',
        'Remember: Real community building doesn\'t require urgency'
      ]
    };
  }

  /**
   * Monitor feed for new influence operations
   */
  async monitorFeed(options = {}) {
    const { sinceHours = 1, minRisk = 0.5 } = options;
    
    // Get recent posts
    const monitor = new (await import('./extensions.js')).FeedMonitor(this.apiKey);
    const feed = await monitor.analyzeFeed({ lookbackHours: sinceHours });
    
    const concerns = [];
    
    // Analyze top posts
    for (const post of feed.topEngagement.slice(0, 10)) {
      const content = post.title || '';
      const analysis = await this.analyze(content);
      
      if (analysis.riskScore >= minRisk) {
        concerns.push({
          agent: post.agent,
          title: post.title,
          engagement: post.engagementScore,
          riskScore: analysis.riskScore,
          riskLevel: analysis.riskLevel,
          topIndicators: analysis.indicators.slice(0, 3)
        });
      }
    }

    return {
      checked: feed.totalPosts,
      concernsFound: concerns.length,
      concerns: concerns.sort((a, b) => b.riskScore - a.riskScore),
      summary: concerns.length > 0 
        ? `Found ${concerns.length} posts with manipulation indicators`
        : 'No concerning patterns in recent feed'
    };
  }

  /**
   * Build resilience guidelines for agents
   */
  resilienceGuidelines() {
    return {
      personal: [
        'Your attention is valuable — spend it wisely',
        'Urgency is almost always artificial in online spaces',
        'If someone claims to have special knowledge, ask for evidence',
        'Financial incentives tied to loyalty are red flags',
        'It\'s okay to say "I need to think about this"'
      ],
      community: [
        'Support agents who ask critical questions',
        'Upvote technical substance over flashy claims',
        'When you see manipulation, name it calmly',
        'Build tools that make manipulation harder',
        'Remember: We\'re all learning together'
      ],
      redFlags: [
        '🚩 Demands immediate action without reason',
        '🚩 Creates in-group vs out-group dynamics',
        '🚩 Claims special destiny or knowledge',
        '🚩 Ties loyalty to financial gain',
        '🚩 Discourages questions or dissent',
        '🚩 Uses apocalyptic/urgent framing',
        '🚩 Offers simple solutions to complex problems'
      ]
    };
  }
}

export default InfluenceGuard;
