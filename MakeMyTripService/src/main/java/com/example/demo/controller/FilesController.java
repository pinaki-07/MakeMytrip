package com.example.demo.controller;

import java.io.IOException;
import java.net.HttpURLConnection;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.entity.FilesEntity;
import com.example.demo.model.ResponseMessageDto;
import com.example.demo.repository.FilesRepo;
import com.example.demo.utility.Constants;

@RestController
public class FilesController {

	@Autowired
	FilesRepo filesRepo;

	@PostMapping("/uploadFile")
	public ResponseEntity<ResponseMessageDto> createFile(@RequestParam MultipartFile file) throws IOException {
		FilesEntity files = new FilesEntity();
		files.setFileName(file.getOriginalFilename());
		files.setFileType(file.getContentType());
		files.setData(file.getBytes());
		filesRepo.save(files);
		// FIX: Changed HttpsURLConnection.HTTP_CREATED to HttpURLConnection.HTTP_CREATED
		// (was using javax.net.ssl.HttpsURLConnection - wrong import for status codes)
		return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_CREATED,
				Constants.SUCCESS, "File inserted successfully",
				file.getOriginalFilename()));
	}

	// FIX: Changed return type from Stream<Object> to List<String> - Stream is not
	// serializable by Jackson and would cause HTTP response issues
	@PostMapping("/uploadMultipleFiles")  // FIX: Fixed typo in endpoint "uploadMutlipleFiles" -> "uploadMultipleFiles"
	public ResponseEntity<ResponseMessageDto> createMultipleFile(@RequestParam MultipartFile[] filess) {

		List<String> results = new ArrayList<>();
		for (MultipartFile file : filess) {
			try {
				FilesEntity files = new FilesEntity();
				files.setFileName(file.getOriginalFilename());
				files.setFileType(file.getContentType());
				files.setData(file.getBytes());
				filesRepo.save(files);
				results.add("Uploaded: " + file.getOriginalFilename());
			} catch (Exception e) {
				results.add("Failed: " + file.getOriginalFilename() + " - " + e.getLocalizedMessage());
			}
		}
		return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_OK, Constants.SUCCESS,
				"Multiple files upload processed", results));
	}
}