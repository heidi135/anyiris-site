import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Film, SlidersHorizontal, ShieldCheck, Download, Play, Trash2, RotateCcw, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// 定义视频片段类型
interface VideoClip {
  id: string;
  name: string;
  blob: Blob;
  duration: number;
  thumbnail: string;
  isSelected: boolean;
}

// 定义步骤类型
type Step = 'upload' | 'edit' | 'preview' | 'download';

export default function Home() {
  // 状态管理
  const [videoClips, setVideoClips] = useState<VideoClip[]>([]);
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [isProcessing, setIsProcessing] = useState(false);
  const [complianceStatus, setComplianceStatus] = useState<'pending' | 'passed' | 'failed'>('pending');
  const [finalVideoUrl, setFinalVideoUrl] = useState<string | null>(null);
  const [activeClipIndex, setActiveClipIndex] = useState(0);
  
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  // 处理文件上传
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newClips: VideoClip[] = [];
    
    Array.from(files).forEach((file) => {
      const videoUrl = URL.createObjectURL(file);
      const video = document.createElement('video');
      
      video.onloadedmetadata = () => {
        // 创建缩略图
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          canvas.width = 320;
          canvas.height = 180;
          video.currentTime = 1; // 取第1秒作为缩略图
          
          video.onseeked = () => {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const thumbnail = canvas.toDataURL('image/jpeg');
            
            const clip: VideoClip = {
              id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
              name: file.name,
              blob: file,
              duration: video.duration,
              thumbnail,
              isSelected: false
            };
            
            setVideoClips(prev => [...prev, clip]);
            toast.success(`成功上传视频: ${file.name}`);
          };
        }
        
        URL.revokeObjectURL(videoUrl);
      };
      
      video.src = videoUrl;
      newClips.push({
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: file.name,
        blob: file,
        duration: 0, // 将在onloadedmetadata中更新
        thumbnail: '', // 将在后续更新
        isSelected: false
      });
    });
    
    // 清空input值，允许重复上传相同文件
    if (uploadInputRef.current) {
      uploadInputRef.current.value = '';
    }
  };

  // 开始编辑视频
  const startEditing = () => {
    if (videoClips.length === 0) {
      toast.error('请先上传视频片段');
      return;
    }
    setCurrentStep('edit');
    setActiveClipIndex(0);
  };

  // 移动视频片段
  const moveClip = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= videoClips.length) return;
    
    const newClips = [...videoClips];
    const [movedClip] = newClips.splice(fromIndex, 1);
    newClips.splice(toIndex, 0, movedClip);
    
    setVideoClips(newClips);
    
    // 如果移动的是当前活跃的片段，更新活跃索引
    if (activeClipIndex === fromIndex) {
      setActiveClipIndex(toIndex);
    }
  };

  // 删除视频片段
  const deleteClip = (id: string) => {
    const newClips = videoClips.filter(clip => clip.id !== id);
    setVideoClips(newClips);
    
    if (newClips.length === 0) {
      setCurrentStep('upload');
    } else if (activeClipIndex >= newClips.length) {
      setActiveClipIndex(newClips.length - 1);
    }
    
    toast.info('视频片段已删除');
  };

  // 处理视频合成
  const processVideo = () => {
    setIsProcessing(true);
    
    // 模拟视频处理过程
    setTimeout(() => {
      setIsProcessing(false);
      setCurrentStep('preview');
      
      // 模拟生成的视频URL
      // 在实际应用中，这里会是后端处理后返回的视频URL
      const mockVideoUrl = "https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=Video%20preview%20placeholder%20with%20modern%20interface&sign=acaf5330c25498d8d55ea8027d85b09f";
      setFinalVideoUrl(mockVideoUrl);
      
      // 模拟合规检查通过
      setComplianceStatus('passed');
      
      toast.success('视频生成成功！');
    }, 3000);
  };

  // 下载视频
  const downloadVideo = () => {
    // 在实际应用中，这里会触发真实的视频下载
    toast.success('视频下载已开始');
    setCurrentStep('download');
  };

  // 返回上一步
  const goBack = () => {
    switch (currentStep) {
      case 'edit':
        setCurrentStep('upload');
        break;
      case 'preview':
        setCurrentStep('edit');
        break;
      case 'download':
        setCurrentStep('preview');
        break;
      default:
        break;
    }
  };

  // 渲染上传步骤
  const renderUploadStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center h-full w-full p-6"
    >
      <div className="w-full max-w-3xl">
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="relative border-2 border-dashed border-indigo-500 rounded-2xl p-12 text-center cursor-pointer bg-indigo-50/50 dark:bg-indigo-900/20"
          onClick={() => uploadInputRef.current?.click()}
        >
          <input
            ref={uploadInputRef}
            type="file"
            accept="video/*"
            multiple
            className="hidden"
            onChange={handleFileUpload}
          />
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-indigo-100 dark:bg-indigo-800 flex items-center justify-center">
            <Upload className="w-8 h-8 text-indigo-600 dark:text-indigo-300" />
          </div>
          <h3 className="text-xl font-bold mb-2 text-gray-800 dark:text-gray-100">上传您的原创视频片段</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            点击或拖放视频文件到此处
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            支持 MP4, MOV, AVI 等常见视频格式
          </p>
        </motion.div>

        {videoClips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-8"
          >
            <h3 className="text-lg font-semibold mb-4 flex items-center text-gray-800 dark:text-gray-100">
              <Film className="w-5 h-5 mr-2 text-indigo-600 dark:text-indigo-400" />
              已上传的视频片段 ({videoClips.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {videoClips.map((clip, index) => (
                <motion.div
                  key={clip.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 * index }}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden"
                >
                  {clip.thumbnail ? (
                    <img 
                      src={clip.thumbnail} 
                      alt={clip.name} 
                      className="w-full h-40 object-cover"
                    />
                  ) : (
                    <div className="w-full h-40 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                      <Film className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-sm font-medium truncate text-gray-800 dark:text-gray-200">{clip.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {clip.duration ? clip.duration.toFixed(1) : '0.0'} 秒
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-6 w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-md flex items-center justify-center"
              onClick={startEditing}
            >
              <SlidersHorizontal className="w-5 h-5 mr-2" />
              开始编辑视频
            </motion.button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );

  // 渲染编辑步骤
  const renderEditStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-full w-full p-6"
    >
      <div className="flex items-center mb-6">
        <button 
          onClick={goBack}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 mr-4"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">编辑您的视频</h2>
      </div>
      
      <div className="flex-grow flex flex-col lg:flex-row gap-6">
        {/* 视频预览区域 */}
        <div className="w-full lg:w-2/3 bg-white dark:bg-gray-800 rounded-xl shadow-md p-4">
          {videoClips.length > 0 && videoClips[activeClipIndex] ? (
            <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden relative">
              <video
                ref={videoPreviewRef}
                src={URL.createObjectURL(videoClips[activeClipIndex].blob)}
                controls
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <Film className="w-12 h-12 text-gray-400" />
            </div>
          )}
          
          <div className="mt-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              {videoClips.length > 0 && videoClips[activeClipIndex] ? videoClips[activeClipIndex].name : '无选中视频'}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {videoClips.length > 0 && videoClips[activeClipIndex] && videoClips[activeClipIndex].duration 
                ? `时长: ${videoClips[activeClipIndex].duration.toFixed(1)} 秒` 
                : '时长: 未知'}
            </p>
          </div>
          
          {/* 编辑工具 */}
          <div className="mt-6 bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">编辑工具</h4>
            <div className="grid grid-cols-3 gap-2">
              <button className="py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700">
                <SlidersHorizontal className="w-4 h-4 mr-1 text-gray-600 dark:text-gray-400" />
                裁剪
              </button>
              <button className="py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700">
                <RotateCcw className="w-4 h-4 mr-1 text-gray-600 dark:text-gray-400" />
                旋转
              </button>
              <button className="py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700">
                <SlidersHorizontal className="w-4 h-4 mr-1 text-gray-600 dark:text-gray-400" />
                调整
              </button>
            </div>
          </div>
        </div>
        
        {/* 视频片段列表 */}
        <div className="w-full lg:w-1/3 flex flex-col">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 flex-grow">
            <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-100">视频片段序列</h3>
            <div className="space-y-3">
              {videoClips.map((clip, index) => (
                <motion.div
                  key={clip.id}
                  className={`p-3 rounded-lg border ${activeClipIndex === index ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'} flex items-center gap-3`}
                  onClick={() => setActiveClipIndex(index)}
                >
                  {clip.thumbnail ? (
                    <img 
                      src={clip.thumbnail} 
                      alt={clip.name} 
                      className="w-16 h-9 object-cover rounded"
                    />
                  ) : (
                    <div className="w-16 h-9 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center">
                      <Film className="w-4 h-4 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-grow min-w-0">
                    <p className="text-sm font-medium truncate text-gray-800 dark:text-gray-200">{clip.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {clip.duration ? clip.duration.toFixed(1) : '0.0'} 秒
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        moveClip(index, index - 1);
                      }}
                      disabled={index === 0}
                      className={`p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 ${index === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <ChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        moveClip(index, index + 1);
                      }}
                      disabled={index === videoClips.length - 1}
                      className={`p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 ${index === videoClips.length - 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteClip(clip.id);
                      }}
                      className="p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-900/30"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mt-4 w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-md flex items-center justify-center"
            onClick={processVideo}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                正在生成视频...
              </>
            ) : (
              <>
                <SlidersHorizontal className="w-5 h-5 mr-2" />
                生成信息流视频
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );

  // 渲染预览步骤
  const renderPreviewStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-full w-full p-6"
    >
      <div className="flex items-center mb-6">
        <button 
          onClick={goBack}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 mr-4"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">预览视频</h2>
      </div>
      
      <div className="flex-grow flex flex-col lg:flex-row gap-6">
        {/* 视频预览区域 */}
        <div className="w-full lg:w-2/3 bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden relative">
            {finalVideoUrl ? (
              <img 
                src={finalVideoUrl} 
                alt="视频预览" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Film className="w-12 h-12 text-gray-400" />
              </div>
            )}
            <div className="absolute inset-0 flex items-center justify-center">
              <button className="w-16 h-16 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center hover:bg-white/50 transition-colors">
                <Play className="w-8 h-8 text-white ml-1" />
              </button>
            </div>
          </div>
          
          {/* 合规检查结果 */}
          <div className="mt-6 p-4 rounded-lg bg-gray-50 dark:bg-gray-900">
            <div className="flex items-start">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 mt-0.5
                ${complianceStatus === 'passed' ? 'bg-green-100 dark:bg-green-900/30' : 
                  complianceStatus === 'failed' ? 'bg-red-100 dark:bg-red-900/30' : 
                  'bg-yellow-100 dark:bg-yellow-900/30'}`}
              >
                {complianceStatus === 'passed' ? (
                  <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
                ) : complianceStatus === 'failed' ? (
                  <Info className="w-5 h-5 text-red-600 dark:text-red-400" />
                ) : (
                  <Info className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                )}
              </div>
              <div>
                <h4 className="text-base font-medium text-gray-800 dark:text-gray-100 mb-1">
                  合规检查
                </h4>
                {complianceStatus === 'passed' ? (
                  <p className="text-sm text-green-600 dark:text-green-400">
                    您的视频已通过合规检查，可以安全发布。
                  </p>
                ) : complianceStatus === 'failed' ? (
                  <p className="text-sm text-red-600 dark:text-red-400">
                    您的视频未通过合规检查，请检查内容并重试。
                  </p>
                ) : (
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">
                    正在进行合规检查...
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* 操作区域 */}
        <div className="w-full lg:w-1/3 flex flex-col">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 flex-grow">
            <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-100">视频信息</h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">视频名称</h4>
                <p className="text-base text-gray-800 dark:text-gray-100">我的信息流视频</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">视频时长</h4>
                <p className="text-base text-gray-800 dark:text-gray-100">
                  {videoClips.reduce((total, clip) => total + clip.duration, 0).toFixed(1)} 秒
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">片段数量</h4>
                <p className="text-base text-gray-800 dark:text-gray-100">{videoClips.length} 个</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">发布建议</h4>
                <p className="text-base text-gray-800 dark:text-gray-100">适合发布在短视频平台</p>
              </div>
            </div>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mt-4 w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-md flex items-center justify-center"
            onClick={downloadVideo}
            disabled={complianceStatus !== 'passed'}
          >
            <Download className="w-5 h-5 mr-2" />
            下载视频
          </motion.button>
          
          <button
            className="mt-3 w-full py-3 px-6 bg-transparent border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800"
            onClick={() => setCurrentStep('edit')}
          >
            <SlidersHorizontal className="w-5 h-5 mr-2" />
            返回编辑
          </button>
        </div>
      </div>
    </motion.div>
  );

  // 渲染下载完成步骤
  const renderDownloadStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center h-full w-full p-6 text-center"
    >
      <div className="w-full max-w-md">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
          <Download className="w-10 h-10 text-green-600 dark:text-green-400" />
        </div>
        <h2 className="text-2xl font-bold mb-2 text-gray-800 dark:text-gray-100">视频下载完成！</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          您的视频已成功下载到设备中，现在可以安全发布了。
        </p>
        
        <div className="grid grid-cols-1 gap-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-md flex items-center justify-center"
            onClick={() => setCurrentStep('upload')}
          >
            <Upload className="w-5 h-5 mr-2" />
            创建新视频
          </motion.button>
          
          <button
            className="py-3 px-6 bg-transparent border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800"
            onClick={() => setCurrentStep('preview')}
          >
            <Film className="w-5 h-5 mr-2" />
            返回预览
          </button>
        </div>
      </div>
    </motion.div>
  );

  // 根据当前步骤渲染不同内容
  const renderContent = () => {
    switch (currentStep) {
      case 'upload':
        return renderUploadStep();
      case 'edit':
        return renderEditStep();
      case 'preview':
        return renderPreviewStep();
      case 'download':
        return renderDownloadStep();
      default:
        return renderUploadStep();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 antialiased">
      {/* 顶部导航 */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <Film className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mr-3" />
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">视频流创</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
              <Info className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>
      </header>
      
      {/* 主内容区域 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[calc(100vh-120px)]">
        {renderContent()}
      </main>
      
      {/* 页脚 */}
      <footer className="bg-white dark:bg-gray-800 shadow-inner py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>© 2025 视频流创 - 让您的原创视频安全高效地转化为信息流内容</p>
        </div>
      </footer>
    </div>
  );
}