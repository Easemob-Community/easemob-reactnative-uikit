Pod::Spec.new do |s|
  s.name         = "RNCallKitBridge"
  s.version      = "1.0.0"
  s.summary      = "React Native CallKit Bridge"
  s.description  = "Bridge for EaseMob CallKit in React Native"
  s.homepage     = "https://www.easemob.com"
  s.license      = { :type => "MIT" }
  s.author       = { "EaseMob" => "support@easemob.com" }
  s.platform     = :ios, "15.0"
  s.source       = { :path => "." }
  
  s.source_files = "*.{h,m}"
  s.public_header_files = "*.h"
  
  s.dependency "React-Core"
  s.dependency "EaseCallUIKit"
  
  s.frameworks = 'UIKit', 'Foundation'
end
