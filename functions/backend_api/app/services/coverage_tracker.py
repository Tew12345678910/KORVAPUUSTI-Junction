"""
MOE Coverage Tracker

Tracks which regulations from the regulation guide are covered by the MOE.
Calculates coverage percentage and identifies missing regulations.
"""
import json
import os
from typing import Dict, List, Set, Any
from datetime import datetime


class CoverageTracker:
    """Tracks MOE coverage against all regulations in the regulation guide."""
    
    def __init__(self, regulation_guide_path: str = None):
        """
        Initialize coverage tracker with regulation guide.
        
        Args:
            regulation_guide_path: Path to regulation guide JSON file
        """
        self.regulation_guide_path = regulation_guide_path or os.path.join(
            os.path.dirname(__file__), '..', '..', '..', 'sample_data', 'realregs.json'
        )
        
        self.all_regulations: Dict[str, Dict[str, Any]] = {}
        self.covered_regulations: Set[str] = set()
        self.findings_by_regulation: Dict[str, Dict[str, Any]] = {}
        
        self._load_regulation_guide()
    
    def _load_regulation_guide(self):
        """Load all regulations from the regulation guide."""
        if not os.path.exists(self.regulation_guide_path):
            print(f"Warning: Regulation guide not found at {self.regulation_guide_path}")
            return
        
        try:
            with open(self.regulation_guide_path, 'r', encoding='utf-8') as f:
                regulations = json.load(f)
            
            for reg in regulations:
                reg_id = reg.get('clause_id') or reg.get('id')
                if reg_id:
                    self.all_regulations[reg_id] = {
                        'id': reg_id,
                        'text': reg.get('text', '') or reg.get('summary', ''),
                        'category': reg.get('category', 'general'),
                        'section': reg.get('section', '')
                    }
            
            print(f"✅ Loaded {len(self.all_regulations)} regulations from guide")
        
        except Exception as e:
            print(f"Error loading regulation guide: {str(e)}")
    
    def mark_regulation_covered(self, regulation_id: str, finding: Dict[str, Any]):
        """
        Mark a regulation as covered (compliant or non-compliant).
        
        Args:
            regulation_id: The regulation ID that was checked
            finding: The assessment finding for this regulation
        """
        if regulation_id in self.all_regulations:
            is_compliant = finding.get('is_compliant', False)
            
            # Mark as covered (regardless of compliance status)
            self.covered_regulations.add(regulation_id)
            
            # Store the finding
            self.findings_by_regulation[regulation_id] = {
                'regulation_id': regulation_id,
                'is_compliant': is_compliant,
                'has_issue': finding.get('has_issue', True),
                'issue_type': finding.get('issue_type', 'none'),
                'severity': finding.get('severity', 'info'),
                'confidence': finding.get('confidence', 0.0),
                'ai_explanation': finding.get('ai_explanation', ''),
                'section_id': finding.get('section_id', ''),
                'page_number': finding.get('page_number', 0)
            }
    
    def get_coverage_stats(self) -> Dict[str, Any]:
        """
        Calculate MOE coverage statistics.
        
        Returns:
            Dictionary with coverage statistics
        """
        total_regulations = len(self.all_regulations)
        covered_count = len(self.covered_regulations)
        uncovered_count = total_regulations - covered_count
        
        coverage_percentage = (covered_count / total_regulations * 100) if total_regulations > 0 else 0
        
        # Count compliant vs non-compliant
        compliant_count = sum(
            1 for f in self.findings_by_regulation.values() 
            if f.get('is_compliant', False)
        )
        non_compliant_count = covered_count - compliant_count
        
        # Compliance percentage (of covered regulations)
        compliance_percentage = (compliant_count / covered_count * 100) if covered_count > 0 else 0
        
        return {
            'total_regulations': total_regulations,
            'covered_regulations': covered_count,
            'uncovered_regulations': uncovered_count,
            'coverage_percentage': round(coverage_percentage, 1),
            'compliant_count': compliant_count,
            'non_compliant_count': non_compliant_count,
            'compliance_percentage': round(compliance_percentage, 1),
            'generated_at': datetime.utcnow().isoformat() + 'Z'
        }
    
    def get_uncovered_regulations(self) -> List[Dict[str, Any]]:
        """
        Get list of regulations that are NOT covered by the MOE.
        
        Returns:
            List of uncovered regulation details
        """
        uncovered = []
        
        for reg_id, reg_data in self.all_regulations.items():
            if reg_id not in self.covered_regulations:
                uncovered.append({
                    'regulation_id': reg_id,
                    'text': reg_data.get('text', '')[:200] + '...',  # Truncate for brevity
                    'category': reg_data.get('category', 'general'),
                    'section': reg_data.get('section', ''),
                    'status': 'NOT_COVERED'
                })
        
        # Sort by regulation ID
        uncovered.sort(key=lambda x: x['regulation_id'])
        
        return uncovered
    
    def get_non_compliant_regulations(self) -> List[Dict[str, Any]]:
        """
        Get list of regulations that are covered but NOT compliant.
        
        Returns:
            List of non-compliant regulation details
        """
        non_compliant = []
        
        for reg_id, finding in self.findings_by_regulation.items():
            if not finding.get('is_compliant', False):
                reg_data = self.all_regulations.get(reg_id, {})
                non_compliant.append({
                    'regulation_id': reg_id,
                    'issue_type': finding.get('issue_type', 'unknown'),
                    'severity': finding.get('severity', 'medium'),
                    'ai_explanation': finding.get('ai_explanation', ''),
                    'confidence': finding.get('confidence', 0.0),
                    'section_id': finding.get('section_id', ''),
                    'page_number': finding.get('page_number', 0),
                    'category': reg_data.get('category', 'general')
                })
        
        # Sort by severity (high -> medium -> low)
        severity_order = {'high': 0, 'medium': 1, 'low': 2, 'info': 3}
        non_compliant.sort(key=lambda x: severity_order.get(x['severity'], 99))
        
        return non_compliant
    
    def get_full_report(self) -> Dict[str, Any]:
        """
        Generate comprehensive coverage report.
        
        Returns:
            Full coverage report with stats, missing regs, and non-compliant regs
        """
        stats = self.get_coverage_stats()
        uncovered = self.get_uncovered_regulations()
        non_compliant = self.get_non_compliant_regulations()
        
        return {
            'coverage_stats': stats,
            'uncovered_regulations': uncovered,
            'non_compliant_regulations': non_compliant,
            'summary': {
                'total_regulations': stats['total_regulations'],
                'coverage_percentage': stats['coverage_percentage'],
                'compliance_percentage': stats['compliance_percentage'],
                'missing_count': len(uncovered),
                'non_compliant_count': len(non_compliant)
            }
        }
    
    def export_report(self, output_path: str):
        """
        Export coverage report to JSON file.
        
        Args:
            output_path: Path to save the report
        """
        report = self.get_full_report()
        
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        
        print(f"✅ Coverage report saved to: {output_path}")
