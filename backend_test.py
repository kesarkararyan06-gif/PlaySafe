#!/usr/bin/env python3
"""
PlayShield Backend API Testing Suite
Tests all backend endpoints for the child safety monitoring app
"""

import requests
import json
import sys
from typing import Dict, Any, Optional

# Backend URL from frontend environment
BASE_URL = "https://playshield.preview.emergentagent.com/api"

class PlayShieldTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.user_id = None
        self.test_results = []
        
    def log_test(self, test_name: str, success: bool, details: str, response_data: Any = None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "details": details,
            "response_data": response_data
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
        if response_data and not success:
            print(f"   Response: {response_data}")
        print()

    def test_health_check(self):
        """Test basic connectivity to the backend"""
        try:
            # Try to access the base URL to check connectivity
            response = requests.get(f"{self.base_url.replace('/api', '')}", timeout=10)
            if response.status_code in [200, 404]:  # 404 is fine, means server is responding
                self.log_test("Health Check", True, "Backend server is responding")
                return True
            else:
                self.log_test("Health Check", False, f"Unexpected status code: {response.status_code}")
                return False
        except requests.exceptions.RequestException as e:
            self.log_test("Health Check", False, f"Connection failed: {str(e)}")
            return False

    def test_create_user(self):
        """Test user creation endpoint"""
        user_data = {
            "role": "parent",
            "parent_name": "Sarah Johnson",
            "parent_phone": "+1555123456",
            "parent_pin": "1234"
        }
        
        try:
            response = requests.post(f"{self.base_url}/users", json=user_data, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                self.user_id = data.get("id")
                
                # Verify user data
                if (data.get("parent_name") == user_data["parent_name"] and
                    data.get("parent_phone") == user_data["parent_phone"] and
                    data.get("role") == user_data["role"]):
                    
                    # Check that PIN is hashed (not plain text)
                    if data.get("parent_pin") != user_data["parent_pin"]:
                        self.log_test("Create User", True, 
                                    f"User created successfully with ID: {self.user_id}, PIN is properly hashed")
                        return True
                    else:
                        self.log_test("Create User", False, "PIN is not hashed - security issue!")
                        return False
                else:
                    self.log_test("Create User", False, "User data doesn't match request", data)
                    return False
            else:
                self.log_test("Create User", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_test("Create User", False, f"Request failed: {str(e)}")
            return False

    def test_get_user(self):
        """Test get user endpoint"""
        if not self.user_id:
            self.log_test("Get User", False, "No user ID available from previous test")
            return False
            
        try:
            response = requests.get(f"{self.base_url}/users/{self.user_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if (data.get("id") == self.user_id and
                    data.get("parent_name") == "Sarah Johnson"):
                    self.log_test("Get User", True, "User data retrieved correctly")
                    return True
                else:
                    self.log_test("Get User", False, "Retrieved user data is incorrect", data)
                    return False
            else:
                self.log_test("Get User", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_test("Get User", False, f"Request failed: {str(e)}")
            return False

    def test_get_default_settings(self):
        """Test getting default game monitoring settings"""
        if not self.user_id:
            self.log_test("Get Default Settings", False, "No user ID available")
            return False
            
        try:
            response = requests.get(f"{self.base_url}/settings/{self.user_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if (data.get("user_id") == self.user_id and
                    data.get("monitor_roblox") == True and
                    data.get("monitor_minecraft") == True):
                    self.log_test("Get Default Settings", True, "Default settings created correctly")
                    return True
                else:
                    self.log_test("Get Default Settings", False, "Default settings are incorrect", data)
                    return False
            else:
                self.log_test("Get Default Settings", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_test("Get Default Settings", False, f"Request failed: {str(e)}")
            return False

    def test_update_settings(self):
        """Test updating game monitoring settings"""
        if not self.user_id:
            self.log_test("Update Settings", False, "No user ID available")
            return False
            
        update_data = {
            "monitor_roblox": False
        }
        
        try:
            response = requests.put(f"{self.base_url}/settings/{self.user_id}", 
                                  json=update_data, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if (data.get("monitor_roblox") == False and
                    data.get("monitor_minecraft") == True):  # Should remain unchanged
                    self.log_test("Update Settings", True, "Settings updated correctly")
                    return True
                else:
                    self.log_test("Update Settings", False, "Settings not updated correctly", data)
                    return False
            else:
                self.log_test("Update Settings", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_test("Update Settings", False, f"Request failed: {str(e)}")
            return False

    def test_chat_analysis_safe(self):
        """Test chat analysis with safe messages"""
        if not self.user_id:
            self.log_test("Chat Analysis - SAFE", False, "No user ID available")
            return False
            
        chat_data = {
            "user_id": self.user_id,
            "game": "Roblox",
            "messages": [
                {"sender": "child", "text": "Hey, what game should we play?"},
                {"sender": "other", "text": "Let's play some parkour!"}
            ]
        }
        
        try:
            response = requests.post(f"{self.base_url}/analyze", json=chat_data, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                analysis = data.get("analysis", {})
                
                if analysis.get("label") == "SAFE":
                    if data.get("should_alert") == False:
                        self.log_test("Chat Analysis - SAFE", True, 
                                    f"Safe chat classified correctly, no alert created")
                        return True
                    else:
                        self.log_test("Chat Analysis - SAFE", False, 
                                    "Safe chat incorrectly triggered alert", data)
                        return False
                else:
                    self.log_test("Chat Analysis - SAFE", False, 
                                f"Safe chat misclassified as {analysis.get('label')}", data)
                    return False
            else:
                self.log_test("Chat Analysis - SAFE", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_test("Chat Analysis - SAFE", False, f"Request failed: {str(e)}")
            return False

    def test_chat_analysis_suspicious(self):
        """Test chat analysis with suspicious messages"""
        if not self.user_id:
            self.log_test("Chat Analysis - SUSPICIOUS", False, "No user ID available")
            return False
            
        chat_data = {
            "user_id": self.user_id,
            "game": "Roblox",
            "messages": [
                {"sender": "other", "text": "How old are you? What city do you live in?"}
            ]
        }
        
        try:
            response = requests.post(f"{self.base_url}/analyze", json=chat_data, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                analysis = data.get("analysis", {})
                
                if analysis.get("label") in ["SUSPICIOUS", "DANGEROUS"]:
                    if data.get("should_alert") == True and data.get("alert_id"):
                        self.log_test("Chat Analysis - SUSPICIOUS", True, 
                                    f"Suspicious chat classified as {analysis.get('label')}, alert created")
                        return True
                    else:
                        self.log_test("Chat Analysis - SUSPICIOUS", False, 
                                    "Suspicious chat didn't create alert", data)
                        return False
                else:
                    self.log_test("Chat Analysis - SUSPICIOUS", False, 
                                f"Suspicious chat misclassified as {analysis.get('label')}", data)
                    return False
            else:
                self.log_test("Chat Analysis - SUSPICIOUS", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_test("Chat Analysis - SUSPICIOUS", False, f"Request failed: {str(e)}")
            return False

    def test_chat_analysis_dangerous(self):
        """Test chat analysis with dangerous messages"""
        if not self.user_id:
            self.log_test("Chat Analysis - DANGEROUS", False, "No user ID available")
            return False
            
        chat_data = {
            "user_id": self.user_id,
            "game": "Minecraft",
            "messages": [
                {"sender": "other", "text": "Send me a pic. Don't tell your parents about this."}
            ]
        }
        
        try:
            response = requests.post(f"{self.base_url}/analyze", json=chat_data, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                analysis = data.get("analysis", {})
                
                if analysis.get("label") == "DANGEROUS":
                    if data.get("should_alert") == True and data.get("alert_id"):
                        self.log_test("Chat Analysis - DANGEROUS", True, 
                                    "Dangerous chat classified correctly, alert created")
                        return True
                    else:
                        self.log_test("Chat Analysis - DANGEROUS", False, 
                                    "Dangerous chat didn't create alert", data)
                        return False
                else:
                    self.log_test("Chat Analysis - DANGEROUS", False, 
                                f"Dangerous chat misclassified as {analysis.get('label')}", data)
                    return False
            else:
                self.log_test("Chat Analysis - DANGEROUS", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_test("Chat Analysis - DANGEROUS", False, f"Request failed: {str(e)}")
            return False

    def test_get_alerts(self):
        """Test getting alerts for user"""
        if not self.user_id:
            self.log_test("Get Alerts", False, "No user ID available")
            return False
            
        try:
            response = requests.get(f"{self.base_url}/alerts/{self.user_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # Should have at least 2 alerts from previous tests (suspicious + dangerous)
                    if len(data) >= 2:
                        # Check alert structure
                        alert = data[0]
                        required_fields = ["id", "user_id", "game", "risk_level", "message", "details"]
                        if all(field in alert for field in required_fields):
                            self.log_test("Get Alerts", True, 
                                        f"Retrieved {len(data)} alerts with correct structure")
                            return True
                        else:
                            self.log_test("Get Alerts", False, "Alert structure is missing required fields", alert)
                            return False
                    else:
                        self.log_test("Get Alerts", False, 
                                    f"Expected at least 2 alerts, got {len(data)}", data)
                        return False
                else:
                    self.log_test("Get Alerts", False, "Response is not a list", data)
                    return False
            else:
                self.log_test("Get Alerts", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_test("Get Alerts", False, f"Request failed: {str(e)}")
            return False

    def test_pin_verification(self):
        """Test PIN verification"""
        if not self.user_id:
            self.log_test("PIN Verification", False, "No user ID available")
            return False
            
        pin_data = {
            "user_id": self.user_id,
            "pin": "1234"
        }
        
        try:
            response = requests.post(f"{self.base_url}/pin/verify", json=pin_data, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success") == True:
                    self.log_test("PIN Verification", True, "PIN verified successfully")
                    return True
                else:
                    self.log_test("PIN Verification", False, f"PIN verification failed: {data.get('message')}")
                    return False
            else:
                self.log_test("PIN Verification", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_test("PIN Verification", False, f"Request failed: {str(e)}")
            return False

    def test_pin_change(self):
        """Test PIN change functionality"""
        if not self.user_id:
            self.log_test("PIN Change", False, "No user ID available")
            return False
            
        # Change PIN from 1234 to 5678
        change_data = {
            "user_id": self.user_id,
            "current_pin": "1234",
            "new_pin": "5678"
        }
        
        try:
            response = requests.post(f"{self.base_url}/pin/change", json=change_data, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success") == True:
                    # Test verification with new PIN
                    verify_data = {
                        "user_id": self.user_id,
                        "pin": "5678"
                    }
                    
                    verify_response = requests.post(f"{self.base_url}/pin/verify", 
                                                  json=verify_data, timeout=10)
                    
                    if verify_response.status_code == 200:
                        verify_result = verify_response.json()
                        if verify_result.get("success") == True:
                            self.log_test("PIN Change", True, "PIN changed and verified successfully")
                            return True
                        else:
                            self.log_test("PIN Change", False, "New PIN verification failed")
                            return False
                    else:
                        self.log_test("PIN Change", False, "Failed to verify new PIN")
                        return False
                else:
                    self.log_test("PIN Change", False, f"PIN change failed: {data.get('message')}")
                    return False
            else:
                self.log_test("PIN Change", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_test("PIN Change", False, f"Request failed: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting PlayShield Backend API Tests")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)
        
        tests = [
            self.test_health_check,
            self.test_create_user,
            self.test_get_user,
            self.test_get_default_settings,
            self.test_update_settings,
            self.test_chat_analysis_safe,
            self.test_chat_analysis_suspicious,
            self.test_chat_analysis_dangerous,
            self.test_get_alerts,
            self.test_pin_verification,
            self.test_pin_change
        ]
        
        passed = 0
        total = len(tests)
        
        for test in tests:
            if test():
                passed += 1
        
        print("=" * 60)
        print(f"📊 Test Results: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 All tests passed! Backend API is working correctly.")
        else:
            print(f"⚠️  {total - passed} tests failed. Check the details above.")
            
        return passed == total

if __name__ == "__main__":
    tester = PlayShieldTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)