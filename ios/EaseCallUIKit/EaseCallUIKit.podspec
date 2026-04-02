Pod::Spec.new do |s|
  s.name             = 'EaseCallUIKit'
  s.version          = '4.18.1'
  s.summary          = 'EaseMob CallKit for iOS'

  s.description      = <<-DESC
EaseMob CallKit provides audio and video call functionality for iOS applications.
                       DESC

  s.homepage         = 'https://www.easemob.com'
  s.license          = { :type => 'MIT', :file => 'LICENSE' }
  s.author           = { 'EaseMob' => 'support@easemob.com' }
  s.source           = { :git => '', :tag => s.version.to_s }

  s.ios.deployment_target = '15.0'

  s.source_files = 'Classes/**/*.{h,m,swift}'

  s.resource_bundles = {
    'EaseCallUIKit' => ['Classes/Resources/*.bundle']
  }
  
  s.static_framework = true
  s.swift_version = '5.0'
  s.frameworks = 'UIKit', 'Foundation', 'Combine', 'AudioToolbox', 'AVFoundation','AVKit', 'CoreMedia', 'CoreVideo', 'CoreGraphics'
  
  s.dependency 'HyphenateChat'
  s.dependency 'AgoraRtcEngine_iOS/RtcBasic', '>=4.6.0'
end
